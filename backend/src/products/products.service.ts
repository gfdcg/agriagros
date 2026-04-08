import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) { }

  async create(userId: number, createProductDto: CreateProductDto) {
    const shop = await this.prisma.shop.findFirst({
      where: { ownerId: userId },
    });

    if (!shop) {
      throw new ForbiddenException('You must have a shop to create products');
    }

    return this.prisma.product.create({
      data: {
        ...createProductDto,
        images: (Array.isArray(createProductDto.images) ? JSON.stringify(createProductDto.images) : createProductDto.images) as any,
        shopId: shop.id,
      },
    });
  }

  async findAll(query: { categoryId?: number; minPrice?: number; maxPrice?: number; minQuantity?: number; piecesPerCarton?: number; search?: string; sort?: string; shopId?: number }) {
    const { categoryId, minPrice, maxPrice, minQuantity, piecesPerCarton, search, sort, shopId } = query;
    const where: any = {};

    if (categoryId) where.categoryId = +categoryId;
    if (minPrice) where.pricePerUnit = { ...where.pricePerUnit, gte: +minPrice };
    if (maxPrice) where.pricePerUnit = { ...where.pricePerUnit, lte: +maxPrice };
    if (minQuantity) where.minQuantity = { lte: +minQuantity };
    if (shopId) where.shopId = +shopId;

    // Only show active products in general listings
    if (where.isActive === undefined) {
      where.isActive = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const orderBy: any = {};
    if (sort) {
      if (sort === 'price_asc') orderBy.pricePerUnit = 'asc';
      else if (sort === 'price_desc') orderBy.pricePerUnit = 'desc';
      else if (sort === 'newest') orderBy.id = 'desc';
    } else {
      orderBy.id = 'desc';
    }

    let products: any[] = await this.prisma.product.findMany({
      where,
      orderBy,
      include: {
        shop: { select: { name: true, logoUrl: true, id: true } },
        category: true,
      },
    });

    // Parse images for all products
    products = products.map(p => ({
      ...p,
      images: this.parseImages(p.images)
    }));

    if (piecesPerCarton) {
      products.sort((a, b) => {
        const valA = a.piecesPerCarton || 0;
        const valB = b.piecesPerCarton || 0;

        const isAGte = valA >= piecesPerCarton;
        const isBGte = valB >= piecesPerCarton;

        if (isAGte && !isBGte) return -1;
        if (!isAGte && isBGte) return 1;

        const diffA = Math.abs(valA - piecesPerCarton);
        const diffB = Math.abs(valB - piecesPerCarton);
        return diffA - diffB;
      });
    }

    return products;
  }

  async findOne(id: number) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        shop: {
          include: {
            owner: { select: { id: true, email: true } }
          }
        },
        category: true,
        reviews: {
          include: { user: { select: { email: true } } },
          orderBy: { createdAt: 'desc' }
        }
      },
    });

    if (product) {
      (product as any).images = this.parseImages(product.images);
    }
    return product;
  }

  private parseImages(images: string | any): string[] {
    if (!images) return [];
    if (Array.isArray(images)) return images;
    try {
      return JSON.parse(images);
    } catch (e) {
      return [images];
    }
  }

  async update(id: number, userId: number, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id);
    if (!product) throw new NotFoundException('Product not found');

    const shop = await this.prisma.shop.findUnique({ where: { id: product.shopId } });
    if (!shop || shop.ownerId !== userId) {
      throw new ForbiddenException('You do not own this product');
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...updateProductDto,
        images: (Array.isArray(updateProductDto.images) ? JSON.stringify(updateProductDto.images) : updateProductDto.images) as any,
      },
    });
  }

  async remove(id: number, userId: number) {
    const product = await this.findOne(id);
    if (!product) throw new NotFoundException('Product not found');

    const shop = await this.prisma.shop.findUnique({ where: { id: product.shopId } });
    console.log(`Attempting to delete product ${id}. User: ${userId}, Owner: ${shop?.ownerId}`);
    if (!shop || shop.ownerId !== userId) {
      console.log('Forbidden: Not the owner');
      throw new ForbiddenException('You do not own this product');
    }

    try {
      // 1. Cancel all ACTIVE auctions for this product
      await this.prisma.auction.updateMany({
        where: {
          productId: id,
          status: 'ACTIVE',
        },
        data: {
          status: 'CANCELLED',
        },
      });

      // 2. Soft delete the product
      const result = await this.prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      console.log('Soft delete successful and auctions cancelled', result);
      return result;
    } catch (err) {
      console.error('Error during soft delete:', err);
      throw err;
    }
  }
}

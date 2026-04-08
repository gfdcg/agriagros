import { Injectable, ForbiddenException } from '@nestjs/common';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ShopsService {
  constructor(private prisma: PrismaService) { }

  async create(userId: number, createShopDto: CreateShopDto) {
    // Check if user already has a shop
    const existingShop = await this.prisma.shop.findFirst({
      where: { ownerId: userId },
    });

    if (existingShop) {
      throw new ForbiddenException('User already has a shop');
    }

    return this.prisma.shop.create({
      data: {
        ...createShopDto,
        ownerId: userId,
      },
    });
  }

  findAll() {
    return this.prisma.shop.findMany({
      include: { owner: { select: { email: true } } },
    });
  }

  findOne(id: number) {
    return this.prisma.shop.findUnique({
      where: { id },
      include: { products: true, owner: { select: { email: true, phone: true } } },
    });
  }

  findByUser(userId: number) {
    return this.prisma.shop.findFirst({
      where: { ownerId: userId },
      include: { products: true },
    });
  }

  update(id: number, updateShopDto: UpdateShopDto) {
    return this.prisma.shop.update({
      where: { id },
      data: updateShopDto,
    });
  }

  remove(id: number) {
    return this.prisma.shop.delete({
      where: { id },
    });
  }
}

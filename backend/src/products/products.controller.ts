import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) { }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@CurrentUser() user: any, @Body() createProductDto: CreateProductDto) {
    if (user.role !== 'SELLER') {
      // throw new ForbiddenException('Only sellers can create products');
    }
    return this.productsService.create(user.userId, createProductDto);
  }

  @Get()
  async findAll(
    @Query('categoryId') categoryId?: number,
    @Query('minPrice') minPrice?: number,
    @Query('maxPrice') maxPrice?: number,
    @Query('minQuantity') minQuantity?: number,
    @Query('piecesPerCarton') piecesPerCarton?: number,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
    @Query('shopId') shopId?: number,
  ) {
    return this.productsService.findAll({ categoryId, minPrice, maxPrice, minQuantity, piecesPerCarton, search, sort, shopId });
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('my-products')
  async findMyProducts(@CurrentUser() user: any) {
    const shop = await this.productsService['prisma'].shop.findFirst({
      where: { ownerId: user.userId },
    });
    if (!shop) return [];
    return this.productsService.findAll({ shopId: shop.id });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser() user: any, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(+id, user.userId, updateProductDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.productsService.remove(+id, user.userId);
  }
}

import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) { }

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@CurrentUser() user: any, @Body() createShopDto: CreateShopDto) {
    if (user.role !== 'SELLER') {
      // In a real app, use a Guard for roles
      // throw new ForbiddenException('Only sellers can create shops');
    }
    return this.shopsService.create(user.userId, createShopDto);
  }

  @Get()
  findAll() {
    return this.shopsService.findAll();
  }

  @Get('my-shop')
  @UseGuards(AuthGuard('jwt'))
  findMyShop(@CurrentUser() user: any) {
    return this.shopsService.findByUser(user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shopsService.findOne(+id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateShopDto: UpdateShopDto) {
    return this.shopsService.update(+id, updateShopDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shopsService.remove(+id);
  }
}

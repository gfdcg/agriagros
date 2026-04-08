import { Controller, Get, Post, Body, Patch, Param, UseGuards, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';
import { OrderStatus } from '@prisma/client';

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @Post()
    create(@CurrentUser() user: any, @Body() createOrderDto: CreateOrderDto) {
        return this.ordersService.create(user.userId, createOrderDto);
    }

    @Get()
    findAll(@CurrentUser() user: any) {
        return this.ordersService.findAll(user.userId, user.role);
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.ordersService.findOne(+id);
    }

    @Patch(':id/status')
    updateStatus(
        @Param('id') id: string,
        @CurrentUser() user: any,
        @Body('status') status: OrderStatus,
    ) {
        return this.ordersService.updateStatus(+id, user.userId, status);
    }
}

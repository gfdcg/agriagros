import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
    constructor(private prisma: PrismaService) { }

    async create(buyerId: number, createOrderDto: CreateOrderDto) {
        const { shopId, items } = createOrderDto;

        // Calculate total price and verify products
        let totalPrice = 0;
        const orderItemsData: { productId: number; quantity: number; priceAtPurchase: number }[] = [];

        for (const item of items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });

            if (!product) {
                throw new NotFoundException(`Product with ID ${item.productId} not found`);
            }

            if (product.shopId !== shopId) {
                throw new BadRequestException(`Product ${product.name} does not belong to shop ${shopId}`);
            }

            if (product.stock < item.quantity) {
                throw new BadRequestException(`Insufficient stock for ${product.name}`);
            }

            const itemPrice = product.pricePerUnit * item.quantity;
            totalPrice += itemPrice;

            orderItemsData.push({
                productId: item.productId,
                quantity: item.quantity,
                priceAtPurchase: product.pricePerUnit,
            });
        }

        // Use a transaction to create order and update stocks
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    buyerId,
                    shopId,
                    totalPrice,
                    items: {
                        create: orderItemsData,
                    },
                },
                include: { items: true },
            });

            // Update stocks
            for (const item of items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: { decrement: item.quantity },
                    },
                });
            }

            return order;
        });
    }

    findAll(userId: number, role: string) {
        if (role === 'ADMIN') {
            return this.prisma.order.findMany({ include: { items: true, shop: true, buyer: { select: { id: true, email: true, name: true, phone: true } } } });
        } else if (role === 'SELLER') {
            return this.prisma.order.findMany({
                where: { shop: { ownerId: userId } },
                include: { items: { include: { product: true } }, buyer: { select: { id: true, email: true, name: true, phone: true } } },
            });
        } else {
            return this.prisma.order.findMany({
                where: { buyerId: userId },
                include: { items: { include: { product: true } }, shop: true, buyer: { select: { id: true, email: true, name: true, phone: true } } },
            });
        }
    }

    findOne(id: number) {
        return this.prisma.order.findUnique({
            where: { id },
            include: { items: { include: { product: true } }, shop: true, buyer: { select: { id: true, email: true, name: true, phone: true } } },
        });
    }

    async updateStatus(id: number, userId: number, status: OrderStatus) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: { shop: true },
        });

        if (!order) throw new NotFoundException('Order not found');
        if (order.shop.ownerId !== userId) throw new BadRequestException('Not authorized to update this order');

        return this.prisma.order.update({
            where: { id },
            data: { status },
        });
    }
}

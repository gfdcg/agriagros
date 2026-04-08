import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class DashboardService {
    constructor(private prisma: PrismaService) { }

    async getStats(userId: number, role: UserRole) {
        if (role === UserRole.SELLER) {
            const shop = await this.prisma.shop.findFirst({ where: { ownerId: userId } });
            if (!shop) return { totalSales: 0, activeListings: 0, pendingOrders: 0 };

            const totalSales = await this.prisma.order.aggregate({
                where: { shopId: shop.id, status: 'COMPLETED' },
                _sum: { totalPrice: true },
            });

            const activeListings = await this.prisma.product.count({
                where: { shopId: shop.id },
            });

            const pendingOrders = await this.prisma.order.count({
                where: { shopId: shop.id, status: 'PENDING' },
            });

            return {
                totalSales: totalSales._sum.totalPrice || 0,
                activeListings,
                pendingOrders,
            };
        } else {
            const totalSpent = await this.prisma.order.aggregate({
                where: { buyerId: userId },
                _sum: { totalPrice: true },
            });

            const activeOrders = await this.prisma.order.count({
                where: { buyerId: userId, status: { notIn: ['COMPLETED', 'CANCELLED'] } },
            });

            const reviewsGiven = await this.prisma.review.count({
                where: { userId },
            });

            return {
                totalSpent: totalSpent._sum.totalPrice || 0,
                activeOrders,
                reviewsGiven,
            };
        }
    }
}

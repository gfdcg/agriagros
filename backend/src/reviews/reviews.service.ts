import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: number, createReviewDto: CreateReviewDto) {
        return this.prisma.review.create({
            data: {
                ...createReviewDto,
                userId,
            },
        });
    }

    async findAll(productId?: number) {
        return this.prisma.review.findMany({
            where: productId ? { productId } : {},
            include: {
                user: { select: { id: true, email: true, role: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async getAverageRating(productId: number) {
        const aggregations = await this.prisma.review.aggregate({
            where: { productId },
            _avg: { rating: true },
            _count: { rating: true },
        });
        return {
            average: aggregations._avg.rating || 0,
            count: aggregations._count.rating || 0,
        };
    }
}

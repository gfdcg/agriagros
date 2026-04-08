import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('reviews')
export class ReviewsController {
    constructor(private readonly reviewsService: ReviewsService) { }

    @UseGuards(AuthGuard('jwt'))
    @Post()
    create(@CurrentUser() user: any, @Body() createReviewDto: CreateReviewDto) {
        return this.reviewsService.create(+user.userId, createReviewDto);
    }

    @Get()
    findAll(@Query('productId') productId?: string) {
        return this.reviewsService.findAll(productId ? +productId : undefined);
    }

    @Get('stats/:productId')
    getStats(@Param('productId') productId: string) {
        return this.reviewsService.getAverageRating(+productId);
    }
}

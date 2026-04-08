import { Controller, Get, Post, Body, Param, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { AuctionsService } from './auctions.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { PlaceBidDto } from './dto/place-bid.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('auctions')
export class AuctionsController {
    constructor(private readonly auctionsService: AuctionsService) { }

    @UseGuards(JwtAuthGuard)
    @Post()
    create(@Body() createAuctionDto: CreateAuctionDto, @Request() req) {
        return this.auctionsService.create(createAuctionDto, req.user.userId);
    }

    @Get()
    findAll() {
        return this.auctionsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.auctionsService.findOne(id);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/bid')
    placeBid(
        @Param('id', ParseIntPipe) id: number,
        @Body() placeBidDto: PlaceBidDto,
        @Request() req,
    ) {
        return this.auctionsService.placeBid(id, placeBidDto.amount, req.user.userId);
    }

    @UseGuards(JwtAuthGuard)
    @Post(':id/accept-bid/:bidId')
    acceptBid(
        @Param('id', ParseIntPipe) id: number,
        @Param('bidId', ParseIntPipe) bidId: number,
        @Request() req,
    ) {
        return this.auctionsService.acceptBid(id, bidId, req.user.userId);
    }
}

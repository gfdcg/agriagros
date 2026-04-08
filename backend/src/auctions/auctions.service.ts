import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAuctionDto } from './dto/create-auction.dto';
import { AuctionsGateway } from './auctions.gateway';

@Injectable()
export class AuctionsService {
    constructor(
        private prisma: PrismaService,
        private auctionsGateway: AuctionsGateway
    ) { }

    async create(createAuctionDto: CreateAuctionDto, sellerId: number) {
        const { productId, quantity, startPrice, endTime } = createAuctionDto;

        // Verify product ownership
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        if (quantity < product.minQuantity || quantity > product.stock) {
            throw new BadRequestException(`Quantity must be between ${product.minQuantity} and ${product.stock}`);
        }

        if (product.shopId) {
            const shop = await this.prisma.shop.findUnique({ where: { id: product.shopId } });
            if (shop && shop.ownerId !== sellerId) {
                throw new BadRequestException('You do not own this product');
            }
        }

        const auction = await this.prisma.auction.create({
            data: {
                sellerId,
                productId,
                quantity,
                startPrice: startPrice || 0,
                currentPrice: startPrice || 0,
                endTime: endTime ? new Date(endTime) : null,
                status: 'ACTIVE',
            },
            include: {
                product: true,
                seller: { select: { email: true, role: true } },
            }
        });

        this.auctionsGateway.broadcastGlobal('auctionCreated', auction);

        return auction;
    }

    async findAll() {
        return this.prisma.auction.findMany({
            where: { status: 'ACTIVE' },
            include: {
                product: true,
                seller: { select: { email: true } },
                _count: { select: { bids: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: number) {
        const auction = await this.prisma.auction.findUnique({
            where: { id },
            include: {
                product: true,
                seller: { select: { email: true, id: true } },
                bids: {
                    orderBy: { amount: 'desc' },
                    include: { bidder: { select: { email: true, id: true } } },
                },
                acceptedBid: {
                    include: { bidder: { select: { email: true, id: true } } }
                }
            },
        });

        if (!auction) {
            throw new NotFoundException('Auction not found');
        }

        return auction;
    }

    async placeBid(auctionId: number, amount: number, bidderId: number) {
        const user = await this.prisma.user.findUnique({ where: { id: bidderId } });
        if (!user || user.role !== 'BUYER') {
            throw new BadRequestException('Only buyers can place bids');
        }

        const auction = await this.prisma.auction.findUnique({
            where: { id: auctionId },
        });

        if (!auction) {
            throw new NotFoundException('Auction not found');
        }

        if (auction.status !== 'ACTIVE') {
            throw new BadRequestException('Auction is closed');
        }

        if (auction.endTime && new Date() > auction.endTime) {
            // Close auction lazily
            await this.prisma.auction.update({
                where: { id: auctionId },
                data: { status: 'CLOSED' }
            });
            throw new BadRequestException('Auction has ended');
        }

        if (amount <= (auction.currentPrice || 0)) {
            throw new BadRequestException(`Bid must be higher than current price: ${auction.currentPrice}`);
        }

        // Transaction to ensure atomic update
        return this.prisma.$transaction(async (prisma) => {
            await prisma.bid.create({
                data: {
                    auctionId,
                    bidderId,
                    amount,
                },
            });

            const updatedAuction = await prisma.auction.update({
                where: { id: auctionId },
                data: { currentPrice: amount },
                include: {
                    bids: {
                        orderBy: { amount: 'desc' },
                        take: 5,
                        include: { bidder: { select: { email: true } } },
                    },
                    product: true,
                    seller: { select: { email: true } }
                }
            });

            this.auctionsGateway.broadcastToAuction(auctionId, 'bidUpdated', updatedAuction);

            return updatedAuction;
        });
    }

    async acceptBid(auctionId: number, bidId: number, sellerId: number) {
        const auction = await this.prisma.auction.findUnique({
            where: { id: auctionId },
            include: { bids: true }
        });

        if (!auction) {
            throw new NotFoundException('Auction not found');
        }

        if (auction.sellerId !== sellerId) {
            throw new BadRequestException('You do not own this auction');
        }

        if (auction.status !== 'ACTIVE') {
            throw new BadRequestException('Auction is already closed');
        }

        const bid = await this.prisma.bid.findUnique({
            where: { id: bidId }
        });

        if (!bid || bid.auctionId !== auctionId) {
            throw new BadRequestException('Invalid bid');
        }

        const result = await this.prisma.$transaction(async (tx) => {
            // 1. Update Auction
            const updatedAuction = await tx.auction.update({
                where: { id: auctionId },
                data: {
                    status: 'CLOSED',
                    acceptedBidId: bidId,
                },
                include: {
                    product: true,
                    seller: { select: { email: true, id: true, shops: true } },
                    acceptedBid: {
                        include: { bidder: { select: { email: true, id: true, phone: true } } }
                    }
                }
            });

            const shopId = updatedAuction.product.shopId;

            // 2. Create Order
            const order = await tx.order.create({
                data: {
                    buyerId: bid.bidderId,
                    shopId: shopId,
                    totalPrice: bid.amount,
                    status: 'PENDING',
                    items: {
                        create: [{
                            productId: updatedAuction.productId,
                            quantity: updatedAuction.quantity,
                            priceAtPurchase: bid.amount / updatedAuction.quantity,
                        }]
                    }
                }
            });

            return { auction: updatedAuction, orderId: order.id };
        });

        this.auctionsGateway.broadcastToAuction(auctionId, 'auctionEnded', result.auction);

        return result;
    }
}


import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { AuctionsGateway } from './auctions.gateway';

@Injectable()
export class AuctionsScheduler {
    private readonly logger = new Logger(AuctionsScheduler.name);

    constructor(
        private readonly prisma: PrismaService,
        private readonly auctionsGateway: AuctionsGateway,
    ) { }

    @Cron(CronExpression.EVERY_MINUTE)
    async handleCron() {
        // this.logger.debug('Checking for expired auctions...');

        const now = new Date();

        // Find active auctions that have passed their end time
        const expiredAuctions = await this.prisma.auction.findMany({
            where: {
                status: 'ACTIVE',
                endTime: {
                    lte: now,
                },
            },
            include: {
                product: true,
                bids: {
                    orderBy: { amount: 'desc' },
                    take: 1
                }
            }
        });

        if (expiredAuctions.length > 0) {
            this.logger.log(`Found ${expiredAuctions.length} expired auctions.`);

            for (const auction of expiredAuctions) {
                // Update status to CLOSED
                await this.prisma.auction.update({
                    where: { id: auction.id },
                    data: { status: 'CLOSED' },
                });

                // Notify clients in the auction room
                this.auctionsGateway.broadcastToAuction(
                    auction.id,
                    'auctionEnded',
                    {
                        auctionId: auction.id,
                        winner: auction.bids.length > 0 ? auction.bids[0].bidderId : null,
                        finalPrice: auction.currentPrice
                    },
                );

                this.logger.log(`Closed auction ${auction.id}`);
            }
        }
    }
}

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
    constructor(private prisma: PrismaService) { }

    create(senderId: number, createMessageDto: CreateMessageDto) {
        return this.prisma.message.create({
            data: {
                senderId,
                receiverId: createMessageDto.receiverId,
                content: createMessageDto.content,
                productId: createMessageDto.productId,
            },
        });
    }

    findAll(userId: number) {
        return this.prisma.message.findMany({
            where: {
                OR: [{ senderId: userId }, { receiverId: userId }],
            },
            include: {
                sender: { select: { email: true, id: true } },
                receiver: { select: { email: true, id: true } },
                product: { select: { name: true, images: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    getConversation(userId: number, otherId: number) {
        return this.prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId, receiverId: otherId },
                    { senderId: otherId, receiverId: userId },
                ],
            },
            include: {
                sender: { select: { email: true, id: true } },
                receiver: { select: { email: true, id: true } },
                product: true,
            },
            orderBy: { createdAt: 'asc' },
        });
    }

    markAsRead(userId: number, senderId: number) {
        return this.prisma.message.updateMany({
            where: {
                receiverId: userId,
                senderId: senderId,
                readAt: null,
            },
            data: { readAt: new Date() },
        });
    }
}

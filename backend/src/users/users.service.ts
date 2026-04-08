import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';

type User = {
    id: number;
    email: string;
    password: string;
    role: string;
    isVerified: boolean;
    verificationCode: string | null;
    phone?: string | null;
    createdAt: Date;
};

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findOne(email: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { email },
        }) as Promise<User | null>;
    }

    async create(data: any): Promise<User> {
        return this.prisma.user.create({
            data,
        }) as Promise<User>;
    }

    async update(id: number, data: any): Promise<User> {
        return this.prisma.user.update({
            where: { id },
            data,
        }) as Promise<User>;
    }
}

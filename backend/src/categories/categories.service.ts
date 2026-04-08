import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { PartialType } from '@nestjs/mapped-types';

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) { }

@Injectable()
export class CategoriesService {
    constructor(private prisma: PrismaService) { }

    create(createCategoryDto: CreateCategoryDto) {
        return this.prisma.category.create({
            data: createCategoryDto,
        });
    }

    findAll() {
        return this.prisma.category.findMany({
            include: { children: true, parent: true },
        });
    }

    findOne(id: number) {
        return this.prisma.category.findUnique({
            where: { id },
            include: { children: true, parent: true, products: true },
        });
    }

    update(id: number, updateCategoryDto: UpdateCategoryDto) {
        return this.prisma.category.update({
            where: { id },
            data: updateCategoryDto,
        });
    }

    remove(id: number) {
        return this.prisma.category.delete({
            where: { id },
        });
    }
}

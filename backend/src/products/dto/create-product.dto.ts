import { IsNotEmpty, IsNumber, IsOptional, IsString, IsArray, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
    @IsNumber()
    @IsNotEmpty()
    categoryId: number;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    @Type(() => Number)
    pricePerUnit: number;

    @IsNumber()
    @Min(0)
    @Type(() => Number)
    minQuantity: number;

    @IsString()
    @IsNotEmpty()
    unit: string;

    @IsNumber()
    @Min(0)
    @Type(() => Number)
    stock: number;

    @IsNumber()
    @Min(1)
    @IsOptional()
    @Type(() => Number)
    piecesPerCarton?: number;

    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    images?: string[];
}

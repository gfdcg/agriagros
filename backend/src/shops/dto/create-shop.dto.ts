import { IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';

export class CreateShopDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsString()
    @IsOptional()
    logoUrl?: string;

    @IsString()
    @IsOptional()
    whatsappNumber?: string;
}

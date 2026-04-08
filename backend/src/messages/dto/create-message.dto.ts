import { IsString, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreateMessageDto {
    @IsNumber()
    @IsNotEmpty()
    receiverId: number;

    @IsString()
    @IsNotEmpty()
    content: string;

    @IsNumber()
    @IsNotEmpty()
    @IsOptional()
    productId?: number;
}

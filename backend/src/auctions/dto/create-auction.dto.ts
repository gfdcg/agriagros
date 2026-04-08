import { IsNotEmpty, IsNumber, IsDateString, Min, IsOptional } from 'class-validator';

export class CreateAuctionDto {
    @IsNotEmpty()
    @IsNumber()
    productId: number;

    @IsNotEmpty()
    @IsNumber()
    @Min(0)
    quantity: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    startPrice?: number;

    @IsOptional()
    @IsDateString()
    endTime?: string;
}

import { IsEmail, IsNotEmpty, IsString, MinLength, IsEnum } from 'class-validator';

export class RegisterDto {
    @IsEmail()
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    password: string;

    @IsEnum(['BUYER', 'SELLER'])
    role: 'BUYER' | 'SELLER';

    @IsString()
    @IsNotEmpty()
    phone: string;
}

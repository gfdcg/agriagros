import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { EmailService } from './email.service';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private emailService: EmailService,
    ) { }

    async validateUser(email: string, pass: string): Promise<any> {
        console.log(`[AuthService] Validating user: ${email}`);
        const user = await this.usersService.findOne(email);
        if (!user) {
            console.log(`[AuthService] User not found: ${email}`);
            return null;
        }

        const isMatch = await bcrypt.compare(pass, user.password);
        console.log(`[AuthService] Password match: ${isMatch}`);

        if (isMatch) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    async login(loginDto: LoginDto) {
        console.log(`[AuthService] Login request received for: ${loginDto.email}`);
        const user = await this.validateUser(loginDto.email, loginDto.password);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isVerified) {
            throw new UnauthorizedException('Please verify your email before logging in');
        }

        const payload = { email: user.email, sub: user.id, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user,
        };
    }

    async register(registerDto: RegisterDto) {
        console.log(`[AuthService] Registration request received for: ${registerDto.email}`);
        const existingUser = await this.usersService.findOne(registerDto.email);
        if (existingUser) {
            throw new UnauthorizedException('Email already registered');
        }

        const hashedPassword = await bcrypt.hash(registerDto.password, 10);
        const verificationCode = '123456'; // FIXED FOR DEV

        const user = await this.usersService.create({
            email: registerDto.email,
            password: hashedPassword,
            role: registerDto.role,
            phone: registerDto.phone,
            verificationCode,
            isVerified: false,
        });

        await this.emailService.sendVerificationEmail(user.email, verificationCode);

        // We don't send JWT yet, user must verify first
        return {
            message: 'Registration successful. Please check your email for verification code.',
            userId: user.id,
            email: user.email,
        };
    }

    async verify(email: string, code: string) {
        const user = await this.usersService.findOne(email);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        if (user.verificationCode !== code) {
            throw new UnauthorizedException('Invalid verification code');
        }

        await this.usersService.update(user.id, {
            isVerified: true,
            verificationCode: null,
        });

        const payload = { email: user.email, sub: user.id, role: user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: { id: user.id, email: user.email, role: user.role, phone: user.phone },
        };
    }
}

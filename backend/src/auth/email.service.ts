import { Injectable } from '@nestjs/common';

@Injectable()
export class EmailService {
    async sendVerificationEmail(email: string, code: string) {
        console.log('-------------------------------------------');
        console.log(`SENDING EMAIL TO: ${email}`);
        console.log(`YOUR VERIFICATION CODE: ${code}`);
        console.log('-------------------------------------------');
        // In a real app, use Nodemailer, SendGrid, etc.
    }
}

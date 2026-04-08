import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function resetPassword(email: string, newPassword: string) {
    console.log(`--- Resetting Password for ${email} ---`);
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        console.log('User NOT found in database.');
        return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
        where: { email },
        data: { password: hashedPassword },
    });

    console.log(`Successfully updated password for ${email}.`);
    console.log(`New temporary password: ${newPassword}`);
}

const targetEmail = 'redamoussa444@gmail.com';
const tempPassword = 'password123';

resetPassword(targetEmail, tempPassword)
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());

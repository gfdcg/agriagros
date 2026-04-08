
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'redamoussaoui55@gmail.com';
    const newPassword = 'agrigros2026';

    console.log(`Hashing new password for ${email}...`);
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    console.log(`Updating database...`);
    const user = await prisma.user.update({
        where: { email },
        data: { password: hashedPassword },
    });

    console.log(`Successfully updated password for ${user.email}`);
    console.log(`New temporary password: ${newPassword}`);
}

main()
    .catch((e) => {
        console.error('Error updating password:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });


import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'redamoussaoui55@gmail.com';
    const pass = 'agrigros2026';

    console.log(`[ValidationTest] Testing for: ${email}`);
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        console.log(`[ValidationTest] User not found: ${email}`);
        process.exit(1);
    }

    console.log(`[ValidationTest] User found. Hashed password from DB: ${user.password}`);

    const isMatch = await bcrypt.compare(pass, user.password);
    console.log(`[ValidationTest] Password match result: ${isMatch}`);

    if (isMatch) {
        console.log('[ValidationTest] SUCCESS: Credentials are valid at the DB/Bcrypt level.');
    } else {
        console.log('[ValidationTest] FAILURE: Credentials do not match.');
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

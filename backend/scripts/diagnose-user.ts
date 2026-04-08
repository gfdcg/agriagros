import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function diagnoseUser(email: string) {
    console.log(`--- Diagnostics for ${email} ---`);
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        console.log('User NOT found in database.');
        return;
    }

    console.log('User found:');
    console.log(`ID: ${user.id}`);
    console.log(`Role: ${user.role}`);
    console.log(`Password Hash: ${user.password}`);

    // Optionally test a common password if the user provided one, 
    // but here we just check if the hash looks like a bcrypt hash.
    if (user.password.startsWith('$2b$') || user.password.startsWith('$2a$')) {
        console.log('Password hash appears to be a valid bcrypt hash.');
    } else {
        console.log('WARNING: Password hash does NOT look like a standard bcrypt hash.');
    }
}

diagnoseUser('redamoussa444@gmail.com')
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());

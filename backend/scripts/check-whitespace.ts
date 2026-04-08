import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkWhitespace(email: string) {
    console.log(`--- Whitespace check for ${email} ---`);
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        // Try finding by like or list all users
        const allUsers = await prisma.user.findMany();
        console.log('User not found by exact match. List of all users:');
        allUsers.forEach(u => {
            console.log(`- [${u.email}] (Length: ${u.email.length})`);
        });
        return;
    }

    console.log(`User found: [${user.email}] (Length: ${user.email.length})`);
}

checkWhitespace('redamoussa444@gmail.com')
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());

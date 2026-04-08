
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'redamoussaoui555@gmail.com';
    const user = await prisma.user.findUnique({
        where: { email },
        include: {
            sentMessages: true,
        }
    });

    if (user) {
        console.log('Recent messages:');
        console.log(JSON.stringify(user.sentMessages, null, 2));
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

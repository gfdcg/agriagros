import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const users = await prisma.user.findMany({
        where: {
            email: {
                contains: 'redamoussaoui'
            }
        },
        select: {
            id: true,
            email: true,
            role: true,
            createdAt: true,
        }
    });

    console.log('All users with "redamoussaoui" in email:');
    console.log(JSON.stringify(users, null, 2));
}

main()
    .catch((e) => {
        console.error('Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

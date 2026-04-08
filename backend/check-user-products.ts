import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findUnique({
        where: { email: 'redamoussaoui55@gmail.com' },
        include: {
            shops: {
                include: {
                    products: true
                }
            }
        }
    });

    console.log('User Shop Data:', JSON.stringify(user?.shops, null, 2));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

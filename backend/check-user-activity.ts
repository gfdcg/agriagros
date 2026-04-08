
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'redamoussaoui555@gmail.com';
    const user = await prisma.user.findUnique({
        where: { email },
        include: {
            orders: true,
            reviews: true,
            sentMessages: true,
        }
    });

    if (user) {
        console.log('User found:');
        console.log(JSON.stringify({
            id: user.id,
            email: user.email,
            role: user.role,
            orderCount: user.orders.length,
            reviewCount: user.reviews.length,
            messageCount: user.sentMessages.length,
        }, null, 2));
    } else {
        console.log('User not found.');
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

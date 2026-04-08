import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const email = 'redamoussaoui55@gmail.com';

    console.log(`Updating user ${email} to SELLER and creating shop...`);

    const user = await prisma.user.update({
        where: { email },
        data: {
            role: 'SELLER'
        }
    });

    const shop = await prisma.shop.create({
        data: {
            ownerId: user.id,
            name: "Ma Ferme",
            description: "Ma boutique Agrigros",
        }
    });

    console.log('User promoted and Shop created:', JSON.stringify({ user, shop }, null, 2));
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

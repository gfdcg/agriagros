import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const shopId = 4; // New shop for user 6
    const categoryId = 1;

    console.log(`Adding test products to shop ${shopId}...`);

    await prisma.product.createMany({
        data: [
            {
                shopId,
                categoryId,
                name: "Tomates Fraîches",
                description: "Belles tomates bio",
                pricePerUnit: 2.5,
                minQuantity: 10,
                unit: "kg",
                stock: 500,
                images: JSON.stringify(["/uploads/test-tomate.jpg"]),
            },
            {
                shopId,
                categoryId,
                name: "Pommes de Terre",
                description: "Pommes de terre de qualité",
                pricePerUnit: 1.2,
                minQuantity: 50,
                unit: "kg",
                stock: 1000,
                images: JSON.stringify(["/uploads/test-pdt.jpg"]),
            }
        ]
    });

    console.log('Test products added!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

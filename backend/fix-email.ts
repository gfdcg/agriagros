import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const oldEmail = 'redamoussaoui555@gmail.com';
    const newEmail = 'redamoussaoui55@gmail.com';

    console.log(`Updating email from ${oldEmail} to ${newEmail}...`);

    const user = await prisma.user.update({
        where: { email: oldEmail },
        data: { email: newEmail },
    });

    console.log(`Successfully updated email!`);
    console.log(JSON.stringify(user, null, 2));
}

main()
    .catch((e) => {
        console.error('Error updating email:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

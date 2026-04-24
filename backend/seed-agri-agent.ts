import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('--- Initialisation des données pour l\'Agri-Agent ---');

    // 1. Trouver ou créer un utilisateur vendeur
    const user = await prisma.user.upsert({
        where: { email: 'vendeur.agri@test.com' },
        update: {},
        create: {
            email: 'vendeur.agri@test.com',
            name: 'Hassan Agri',
            password: 'password123',
            role: 'SELLER',
            isVerified: true
        }
    });

    // 2. Créer une boutique
    const shop = await prisma.shop.upsert({
        where: { id: 100 }, // ID arbitraire pour le test
        update: {},
        create: {
            id: 100,
            name: 'Magasin Agricole Global',
            ownerId: user.id,
            description: 'Matériel d\'irrigation et intrants agricoles.'
        }
    });

    // 3. Créer la catégorie Irrigation
    const category = await prisma.category.upsert({
        where: { name: 'Irrigation' },
        update: {},
        create: {
            name: 'Irrigation',
            slug: 'irrigation'
        }
    });

    // 4. Ajouter les produits spécifiques demandés
    console.log('Nettoyage et ajout des produits d\'irrigation...');
    
    const productData = [
        {
            name: 'Tuyau goutte à goutte 16mm',
            description: 'Tuyau haute qualité pour système de goutte-à-goutte, espacement 33cm.',
            pricePerUnit: 15.0,
            unit: 'Rouleau 100m',
            stock: 50,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Programmateur d\'irrigation Cloud',
            description: 'Programmateur automatique avec connexion WiFi, idéal pour économiser l\'eau.',
            pricePerUnit: 450.0,
            unit: 'Unité',
            stock: 15,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Filtre à eau agricole',
            description: 'Filtre à disques pour protéger les goutteurs contre les impuretés.',
            pricePerUnit: 120.0,
            unit: 'Unité',
            stock: 20,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Fongicide Cuivré Bio',
            description: 'Idéal pour traiter les taches sur les feuilles et les maladies fongiques.',
            pricePerUnit: 85.0,
            unit: 'Litre',
            stock: 30,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Pesticide Large Spectre',
            description: 'Protection efficace contre les pucerons, insectes et autres parasites.',
            pricePerUnit: 150.0,
            unit: '500ml',
            stock: 25,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Traitement Anti-Jaunissement',
            description: 'Engrais riche en fer et magnésium pour corriger les carences.',
            pricePerUnit: 60.0,
            unit: 'Sac 5kg',
            stock: 40,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        // Nouveaux produits pour l'Agri-Agent
        {
            name: 'POMPE D\'EAU SOLAIRE',
            description: 'Pompe à eau solaire haute performance pour puits profond.',
            pricePerUnit: 4500.0,
            unit: 'Unité',
            stock: 12,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Panneaux Solaires 450W',
            description: 'Panneau photovoltaïque performant pour installations agricoles.',
            pricePerUnit: 1200.0,
            unit: 'Unité',
            stock: 100,
            minQuantity: 5,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Motopompe Thermique Essene',
            description: 'Idéale pour le pompage rapide depuis un bassin.',
            pricePerUnit: 3200.0,
            unit: 'Unité',
            stock: 8,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Aspersseur Rotatif Agricole',
            description: 'Canon d\'arrosage à longue portée spécial aspersion et pivots.',
            pricePerUnit: 150.0,
            unit: 'Unité',
            stock: 60,
            minQuantity: 2,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Semence de Tomate Hybride',
            description: 'Semences à haut rendement et résistantes aux maladies.',
            pricePerUnit: 250.0,
            unit: 'Sachet 5000 graines',
            stock: 200,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Semence de Blé Tendre',
            description: 'Semences sélectionnées pour un rendement optimal.',
            pricePerUnit: 8.0,
            unit: 'Kg',
            stock: 5000,
            minQuantity: 100,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        },
        {
            name: 'Engrais NPK (Riche Potassium)',
            description: 'Formule idéale pour la fructification et la croissance.',
            pricePerUnit: 450.0,
            unit: 'Sac 50kg',
            stock: 80,
            minQuantity: 1,
            categoryId: category.id,
            shopId: shop.id,
            images: '[]'
        }
    ];

    // Supprimer les versions précédentes pour éviter les doublons au nom non-unique
    await prisma.product.deleteMany({
        where: {
            name: { in: productData.map(p => p.name) }
        }
    });

    // Créer les nouveaux produits
    await prisma.product.createMany({
        data: productData
    });

    console.log('✅ Base de données prête pour les tests de l\'Agri-Agent !');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

# Agrigros - Guide de Démarrage

Ce guide vous explique étape par étape comment lancer votre application de marketplace agricole.

## 1. Pré-requis

*   **Node.js** (v18 ou supérieur) installé.
*   **Docker** (pour la base de données) OU un serveur **PostgreSQL** installé localement.
*   **Expo Go** sur votre téléphone (pour tester le mobile) ou un émulateur Android/iOS.

## 2. Démarrer la Base de Données (XAMPP)

1. Lancez **XAMPP Control Panel**.
2. Démarrez les modules **Apache** et **MySQL**.
3. Ouvrez un navigateur et allez sur `http://localhost/phpmyadmin`.
4. Créez une nouvelle base de données nommée `agrigros`.

Assurez-vous que le fichier `backend/.env` est configuré ainsi (utilisateur root, pas de mot de passe) :
```env
DATABASE_URL="mysql://root:@localhost:3306/agrigros"
```

Ensuite, créez les tables :
```bash
cd backend
npm install
npx prisma migrate dev --name init
```

## 3. Lancer le Backend (API)

Dans un terminal :
```bash
cd backend
npm run start:dev
```
*Le serveur sera accessible sur `http://localhost:3000`*

## 4. Lancer le Frontend Web

Dans un **nouveau** terminal :
```bash
cd frontend-web
npm install
npm run dev
```
*L'application sera accessible sur `http://localhost:5173` (ou port affiché)*

## 5. Lancer le Frontend Mobile

Dans un **nouveau** terminal :
```bash
cd frontend-mobile
npm install
npx expo start
```
*Scannez le QR code avec l'application Expo Go sur votre téléphone.*

## 6. Comptes de Test (A créer)

Une fois l'application lancée, vous pouvez créer :
*   Un compte **Vendeur** (via la page "Sign Up" en choisissant "Seller").
*   Un compte **Acheteur** (via la page "Sign Up" en choisissant "Buyer").

Le vendeur pourra créer sa boutique et ajouter des produits.
L'acheteur pourra voir les produits sur l'application mobile.

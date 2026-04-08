# Agrigros - Plateforme de Commerce Agricole B2B

Bienvenue sur le projet **Agrigros**, une solution complète pour la mise en relation des producteurs et acheteurs agricoles en gros.

Cette version inclut la **nouvelle fonctionnalité d'Enchères en Temps Réel**.

---

## 🚀 Fonctionnalités Principales

- **Marketplace B2B** : Achat et vente de produits agricoles en gros.
- **Enchères Live** : Système d'enchères en temps réel avec mises à jour instantanées (WebSockets).
- **Gestion des Stocks** : Tableau de bord pour les vendeurs.
- **Messagerie** : Chat en direct entre acheteurs et vendeurs.
- **Application Mobile** : Pour les acheteurs sur le terrain.

---

## 🛠️ Pré-requis

Assurez-vous d'avoir installé :
- **Node.js** (v18 ou supérieur)
- **PostgreSQL** ou **MySQL** (via XAMPP ou Docker)
- **Git**

---

## 📦 Installation et Démarrage

### 1. Base de Données

1. Créez une base de données MySQL nommée `agrigros`.
2. Configurez le fichier `backend/.env` avec vos accès (ex: `mysql://root:@localhost:3306/agrigros`).
3. Lancez les migrations :
   ```bash
   cd backend
   npx prisma migrate dev
   ```

### 2. Backend (API & WebSockets)

Le backend gère l'API REST et le serveur WebSocket pour les enchères.

```bash
cd backend
npm install
npm run start:dev
```
> Le serveur démarrera sur `http://localhost:3000`.

### 3. Frontend Web (Dashboard & Enchères)

L'interface web pour les vendeurs et l'administration des enchères.

```bash
cd frontend-web
npm install
npm run dev
```
> L'application sera accessible sur `http://localhost:5173`.

### 4. Frontend Mobile (Optionnel)

L'application pour les acheteurs.

```bash
cd frontend-mobile
npm install
npx expo start
```
> Scannez le QR code avec l'application **Expo Go**.

---

## 🧪 Tester les Enchères

Pour vérifier le bon fonctionnement du système d'enchères en temps réel :

1. **Ouvrez deux navigateurs** différents (ou une fenêtre de navigation privée).
2. Connectez-vous avec deux comptes différents (ex: Vendeur et Acheteur).
   - Code de vérification par défaut : `123456`.
3. **Vendeur** : Créez une nouvelle enchère depuis la page "Enchères".
4. **Acheteur** : Allez sur l'enchère et placez une offre.
5. **Observez** : Le prix se met à jour instantanément sur l'autre fenêtre sans rechargement.

---

## 📁 Structure du Projet

- `backend/` : Serveur NestJS.
  - `src/auctions/` : Logique des enchères et WebSockets.
  - `src/auth/` : Gestion de l'authentification (JWT).
- `frontend-web/` : Application React + Vite.
  - `src/pages/Auctions.tsx` : Liste des enchères en temps réel.
  - `src/pages/AuctionDetails.tsx` : Détail et salle d'enchère.
- `frontend-mobile/` : Application React Native.

---

## 🆘 Dépannage

- **Erreur de connexion ?** Vérifiez que le backend tourne bien sur le port 3000.
- **WebSocket ne connecte pas ?** Assurez-vous que votre pare-feu ou antivirus ne bloque pas les connexions WebSocket.
- **Login impossible ?** Utilisez le code `123456` après l'inscription.

Bon développement ! 🌱

# Projet : Agrigros Smart-Agri (Titre Proposé)

**Titre de l'application suggéré :** *Agrigros Smart-Agri* (ou *Agrigros AI+*)

---

## CAHIER DES CHARGES : Intégration IA et Assistance Vocale

### 1. Contexte et Objectifs du Projet
L'application **Agrigros** est une plateforme B2B de commerce agricole en gros, intégrant déjà une marketplace, un système d'enchères en temps réel, et une gestion des stocks. 
L'objectif de cette nouvelle phase est de rendre la plateforme **intelligente et accessible** sur le terrain, en y ajoutant une assistance vocale et un moteur d'Intelligence Artificielle (IA) capable de résoudre les problématiques des agriculteurs tout en poussant les ventes des produits du catalogue.

### 2. Cibles Utilisateurs
*   **Agriculteurs / Producteurs** : Utilisateurs souvent sur le terrain, ayant besoin de solutions rapides à des problèmes agronomiques, et pour qui la saisie textuelle n'est pas toujours pratique.
*   **Acheteurs / Grossistes** : Cherchant des produits spécifiques rapidement via la voix.

### 3. Nouvelles Fonctionnalités Clés

#### 3.1. Le Conseiller Technique Virtuel (IA de Recommandation Équipement)
*   **Concept** : Un module de type "Conseiller Expert" focalisé sur le matériel agricole, l'irrigation, et l'énergie (solaire, électrique). L'utilisateur décrit un projet, une panne, ou analyse des paramètres (nature du sol, surface, besoin en eau). 
    *   *Exemple* : L'agriculteur indique : *"J'ai un champ de 5 hectares, le sol est sablonneux et je veux installer un système d'irrigation alimenté par l'énergie solaire avec un débit de 10m3/heure. Que me faut-il ?"*
*   **Processus** :
    1.  **Analyse NLP (Machine Learning)** : L'IA identifie l'intention (création d'un système d'irrigation solaire) et extrait les paramètres clés (5ha, sol sablonneux, 10m3/h).
    2.  **Recherche Contextuelle & Dimensionnement** : L'IA calcule ou estime le besoin technique, puis cherche la solution optimale dans le catalogue **Agrigros** (Panneaux, pompes, tuyauterie).
    3.  **Résolution** : L'IA propose un "Panier Solution" complet, expliquant le choix de chaque équipement. Mettant en avant les produits existants de la liste Agrigros, tels que :
        *   **Matériel Électrique & Solaire** : *Onduleurs, Coffrets étanches, Projecteurs, Caméras solaires, Para‑foudres, Ventilateurs, Boîtes de jonction, Bornes électriques, Commandes à distance, Voyants LED, Disjoncteurs, Minuteries digitales, Fusibles et porte-fusibles, Relais de niveau, Cosses et connecteurs.*
        *   **Pompage & Irrigation** : *Générateurs, Pompes électriques, Tuyaux et accessoires, Vannes (PVC ou papillon), Clapets crépines, Filtres à disque.*
        *   **Entretien & Jardinage** : *Pulvérisateurs, Scies et outils de jardin, Tuyaux d’arrosage et goutteurs, Colliers de tuteurage, Presses étoupe, Tubing et accessoires irrigation, Accessoires divers (manomètres, trimmers).*

#### 3.2. Le Système d'Assistance Vocale (Voice-to-Action)
*   **Concept** : Permettre de naviguer, chercher et interagir avec l'application par la voix ("mains libres").
*   **Intégration** : 
    *   Un bouton "Microphone" flottant ou persistant sur l'interface (Web et Mobile).
    *   **Speech-to-Text (STT)** : L'utilisateur dicte son problème ou sa recherche (ex: *"Je cherche 10 tonnes de blé"* ou *"Combien coûte l'enchère numéro 45 ?"*).
    *   **Text-to-Speech (TTS) optionnel** : L'IA peut lire sa réponse à voix haute (très utile pour les personnes illettrées ou occupées sur le champ).
    *   **Support Multilingue / Dialectal** : Capacité (à terme) de comprendre la Darija marocaine ou l'arabe classique, puisque la plateforme contient déjà des traductions en Darija.

### 4. Spécifications Techniques (Approche Machine Learning / Deep Learning Propriétaire)

*   **Backend (Python / FastAPI ou Flask recommandé pour l'IA, interfacé avec NestJS)** :
    *   Création d'un microservice IA dédié en Python (idéal pour le ML/DL) qui communique avec le backend NestJS existant via API REST ou gRPC.
*   **Moteur NLP & Recommandation (Deep Learning)** :
    *   **Classification d'Intentions & Extraction d'Entités (NER)** : Entraînement d'un modèle de Deep Learning (ex: basé sur l'architecture Transformer comme BERT ou RoBERTa, via *Hugging Face* et *PyTorch*/*TensorFlow*) pour comprendre le texte de l'agriculteur et extraire la maladie, la culture, et le besoin.
    *   **Système de Recommandation (Filtrage Collaboratif / Content-Based)** : Modèles de Machine Learning (ex: *Scikit-Learn* avec TF-IDF ou *Word2Vec/Doc2Vec*) pour calculer la similarité cosinus entre le problème identifié par le modèle NLP et les descriptions des produits dans la base de données Agrigros.
*   **Système d'Assistance Vocale (Speech-to-Text & Text-to-Speech via Deep Learning)** :
    *   **Speech-to-Text (ASR - Automatic Speech Recognition)** : Au lieu d'utiliser des API web, déploiement d'un modèle open-source fine-tuné comme **Whisper (OpenAI)** en local sur votre serveur. Ce modèle excelle et peut être affiné (fine-tuning) pour la Darija ou le vocabulaire agricole spécifique.
    *   **Text-to-Speech (TTS)** : Utilisation de modèles de synthèse vocale par Deep Learning (ex: *Tacotron 2*, *FastSpeech* ou *VITS*) pour générer une voix naturelle et fluide qui lit les recommandations à l'utilisateur.
*   **Base de Données & Indexation Vectorielle** :
    *   Utilisation de bases de données vectorielles (ex: *Pinecone*, *Milvus*, ou *pgvector* pour PostgreSQL) pour stocker les embeddings (représentations vectorielles denses issues du modèle Deep Learning) des produits. Cela permet une recherche ultra-rapide des produits pertinents "proches" du problème soumis.

#### 4.1. Architecture : Comment relier la BDD Agrigros à l'IA ?
Pour que votre modèle d'IA (Deep Learning) recommande en temps réel *exactement* les produits disponibles sur la plateforme **sans inventer de faux produits** (hallucinations), on utilise une architecture hybride appelée **RAG (Retrieval-Augmented Generation)** couplée à une **Synchronisation Vectorielle** :

1.  **L'Extraction des Produits (ETL)** : Chaque nuit (ou à chaque nouvel ajout de produit par un vendeur via NestJS), un script Python récupère les données textuelles de votre BDD SQL (Titre, Description, Catégorie, Prix). *Exemple : "Onduleur Solaire 5kW, anti-surtension".*
2.  **La Vectorisation (Embedding)** : Votre modèle de Deep Learning (ex: un modèle Sentence-Transformer) va transformer ce texte en un "Vecteur Mathématique" (une suite de centaines de nombres). Ce vecteur capture le *sens* et l'utilité du produit. 
3.  **Le Stockage Vectoriel** : Ces suites de nombres sont sauvegardées dans une base de données spéciale (une **VectorDB** comme *pgvector* ou *Milvus*), tout en gardant l'ID original SQL du produit (`product_id: 452`).
4.  **Le Match en Temps Réel** : 
    *   Lorsque l'agriculteur pose sa question vocale (*"Ma pompe grille à cause de l'orage"*), le modèle convertit aussi *sa question* en vecteur mathématique.
    *   La VectorDB calcule instantanément la distance entre le "vecteur de la question" et tous les "vecteurs des produits".
    *   Le produit "Para-foudres" ou "Coffret étanche" sera le plus "proche" mathématiquement. L'IA récupère son `product_id`, l'envoie à votre NestJS, qui affiche instantanément la carte produit sur le téléphone de l'utilisateur !

*   **Pipeline MLOps** :
    *   Mise en place d'un pipeline d'entraînement régulier des modèles (ex: *MLflow*) à mesure que de nouveaux produits sont ajoutés sur la marketplace ou que de nouvelles données vocales sont récoltées pour améliorer la compréhension du modèle.

### 5. Exemples Concrets d'Interactions (Use Cases)

Voici comment l'IA croise les données (nature du sol, type de culture) avec votre catalogue pour proposer une solution complète.

#### 🎯 Exemple 1 : Projet d'Irrigation Solaire (Sol Sablonneux)
*   **Requête Vocale de l'Agriculteur :** *"Je veux installer un système d'irrigation goutte-à-goutte pour 5 hectares d'orangers. Mon puits fait 30 mètres, et la terre est très sablonneuse."*
*   **Analyse de l'IA (Machine Learning / Agronomie) :**
    *   *Sol sablonneux* = L'eau s'infiltre très vite. Il faut des **Goutteurs** rapprochés et un débit régulier, mais surtout un excellent système de filtration pour que le sable ne bouche pas les goutteurs.
    *   *Puits de 30m* = Nécessite une **Pompe submersible** puissante.
*   **Recommandation (Le Panier Solution Agrigros) :**
    1.  **Pompes électriques** (Adaptée pour 30m de profondeur).
    2.  **Panneaux solaires & Onduleurs** (Pour alimenter la pompe).
    3.  **Filtres à disque** *(Crucial ici : "Indispensable pour bloquer le sable fin de votre sol")*.
    4.  **Tuyaux d’arrosage et goutteurs** (Avec un espacement spécifique recommandé pour orangers en sol sableux).
    5.  **Clapets crépines** (Pour protéger la pompe).
    6.  **Relais de niveau** (Pour arrêter la pompe si l'eau du puits baisse trop cet été).

#### 🎯 Exemple 2 : Problème Électrique (Surtensions Météo)
*   **Requête Vocale de l'Agriculteur :** *"À chaque orage, la pompe de mon système d'irrigation disjoncte ou grille. Que dois-je acheter pour la protéger ?"*
*   **Analyse de l'IA :** Le réseau électrique est instable ou exposé à la foudre. Il faut sécuriser le coffret de commande de la pompe.
*   **Recommandation (Le Panier Solution Agrigros) :**
    1.  **Coffrets étanches** (Pour protéger l'installation de la pluie).
    2.  **Para-foudres** (La solution principale au problème d'orage).
    3.  **Disjoncteurs & Fusibles** (Pour protéger la pompe des variations de courant et courts-circuits).
    4.  **Cosses et connecteurs** (Pour refaire le câblage proprement).
    5.  **Presses étoupe** (Pour garantir l'étanchéité du passage des câbles).

#### 🎯 Exemple 3 : Modernisation / Automatisation
*   **Requête Vocale de l'Agriculteur :** *"Je perds trop de temps à allumer et éteindre manuellement les vannes de mon champ de légumes. Je veux automatiser ça."*
*   **Analyse de l'IA :** Besoin de domotique agricole pour gérer l'ouverture/fermeture des circuits d'eau à distance ou selon des plages horaires.
*   **Recommandation (Le Panier Solution Agrigros) :**
    1.  **Commandes à distance** (Modules pour ouvrir/fermer via le téléphone).
    2.  **Minuteries digitales** (Pour programmer les heures d'irrigation).
    3.  **Vannes papillon (ou électrovannes)** (Pilotees par la minuterie ou la commande à distance).
    4.  **Voyants LED** (Pour visualiser de loin quelle parcelle est en cours d'arrosage).

### 6. Contraintes et Sécurité
*   **Fiabilité** : L'IA doit émettre un avertissement stipulant qu'elle donne des conseils indicatifs et qu'elle ne remplace pas l'avis d'un expert agronome physique.
*   **Performance** : La conversion vocale et la réponse de l'IA doivent s'exécuter en moins de 3 secondes pour garder une fluidité d'utilisation.

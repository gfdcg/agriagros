from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import torch
import pickle
import numpy as np
import re
from model import AgriLSTM
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Autoriser les requêtes depuis le frontend/backend NestJS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Charger les ressources du modèle
print("Chargement de l'Agri-Agent (Modèle LSTM)...")

# Chargement du vocabulaire et configuration
with open('agri_agent/vocab.pkl', 'rb') as f:
    word2idx = pickle.load(f)
with open('agri_agent/label_encoder.pkl', 'rb') as f:
    le = pickle.load(f)
with open('agri_agent/model_config.pkl', 'rb') as f:
    config = pickle.load(f)

# Initialisation du modèle LSTM
model = AgriLSTM(config['vocab_size'], config['embedding_dim'], config['hidden_dim'], config['num_classes'])
model.load_state_dict(torch.load('agri_agent/model.pth'))
model.eval()

class Query(BaseModel):
    message: str

EXPERT_KNOWLEDGE = {
    "irrigation_gag": {
        "label": "Irrigation (Goutte-à-Goutte)",
        "solution": "Pour une irrigation précise et économe en eau, le système de goutte-à-goutte est idéal. Voici le matériel nécessaire disponible dans notre catalogue :",
        "search_term": "tuyau goutte irrigation"
    },
    "irrigation_aspersion": {
        "label": "Irrigation (Aspersion)",
        "solution": "D'accord, vous souhaitez mettre en place ou réparer un système d'irrigation par aspersion. Voici les asperseurs et accessoires disponibles dans notre catalogue :",
        "search_term": "asperseur aspersseur aspersion pivot"
    },
    "energie": {
        "label": "Énergie et Pompage",
        "solution": "Un problème d'énergie bloque votre production. Le passage au solaire est souvent la solution la plus rentable à long terme pour les exploitations au Maroc.",
        "search_term": "pompe solaire panneaux électrique motopompe"
    },
    "plantation": {
        "label": "Projet de Plantation et Culture",
        "solution": "Pour démarrer votre projet de plantation, voici une estimation des besoins essentiels.",
        "search_term": "semence engrais irrigation tuyaux"
    },
    "maladie_traitement": {
        "label": "Santé des Plantes et Traitement",
        "solution": "Vos plantes semblent souffrir d'une maladie ou carence. Il est conseillé de traiter rapidement. Voici quelques produits phytosanitaires recommandés :",
        "search_term": "fongicide traitement pesticide insecte carence"
    }
}

# Liste des salutations pour filtrage
GREETINGS = {
    "bonjour", "salut", "hello", "hi", "bnj", "cc", "cv", "bonsoir", "coucou", "test", "hey"
}

# Mots-clés prioritaires pour forcer la catégorie (bypass LSTM)
PUMP_KEYWORDS = {"pompe", "motopompe", "pompage"}
DISEASE_KEYWORDS = {"maladie", "malade", "fongicide", "pesticide", "jaunisse", "insectes", "pucerons", "taches", "traitement", "carence"}
GAG_KEYWORDS = {"tuyau", "tuyaux", "tiyaux", "tiyau", "goutte", "gag"}
ASPERSION_KEYWORDS = {"aspersion", "asperseur", "aspersseur", "asperseurs", "aspersseurs", "sprinkler", "pivot", "canon", "pistolet"}
PLANTATION_KEYWORDS = {"semence", "graine", "graines", "plant", "plants", "planter", "plantee", "tomate", "tomates", "ble", "blé", "mais", "maïs"}

# Profils par culture (Normes agronomiques par hectare)
CROP_PROFILES = {
    "tomate": {
        "seeds_per_ha": 25000,
        "seed_unit": "plants",
        "tuyaux_m_per_ha": 8000,
        "engrais_kg_per_ha": 300,
        "engrais_type": "Engrais NPK (Riche Potassium)",
        "irrigation_type": "goutte-à-goutte"
    },
    "ble": {
        "seeds_per_ha": 150,
        "seed_unit": "kg de semences",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 150,
        "engrais_type": "Ammonitrate (Azote)",
        "irrigation_type": "aspersion/pivot"
    },
    "blé": {
        "seeds_per_ha": 150,
        "seed_unit": "kg de semences",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 150,
        "engrais_type": "Ammonitrate (Azote)",
        "irrigation_type": "aspersion/pivot"
    },
    "mais": {
        "seeds_per_ha": 80000,
        "seed_unit": "graines",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 250,
        "engrais_type": "Urée (Azote fort)",
        "irrigation_type": "aspersion/gravitaire"
    },
    "maïs": {
        "seeds_per_ha": 80000,
        "seed_unit": "graines",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 250,
        "engrais_type": "Urée (Azote fort)",
        "irrigation_type": "aspersion/gravitaire"
    },
    "olivier": {
        "seeds_per_ha": 300,
        "seed_unit": "arbres (plants)",
        "tuyaux_m_per_ha": 2000,
        "engrais_kg_per_ha": 400,
        "engrais_type": "Engrais Organique / NPK",
        "irrigation_type": "goutte-à-goutte espacé"
    },
    "oranger": {
        "seeds_per_ha": 400,
        "seed_unit": "arbres (plants)",
        "tuyaux_m_per_ha": 2500,
        "engrais_kg_per_ha": 500,
        "engrais_type": "Engrais NPK + Microéléments",
        "irrigation_type": "goutte-à-goutte (double rampe)"
    },
    "pomme de terre": {
        "seeds_per_ha": 2500,
        "seed_unit": "kg de tubercules",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 600,
        "engrais_type": "Engrais de fond (P/K)",
        "irrigation_type": "aspersion"
    },
    "vigne": {
        "seeds_per_ha": 2500,
        "seed_unit": "plants",
        "tuyaux_m_per_ha": 4000,
        "engrais_kg_per_ha": 250,
        "engrais_type": "NPK Équilibré",
        "irrigation_type": "goutte-à-goutte"
    },
    "menthe": {
        "seeds_per_ha": 100000,
        "seed_unit": "boutures",
        "tuyaux_m_per_ha": 6000,
        "engrais_kg_per_ha": 100,
        "engrais_type": "Urée",
        "irrigation_type": "goutte-à-goutte dense"
    },
    "avocat": {
        "seeds_per_ha": 400,
        "seed_unit": "arbres (plants)",
        "tuyaux_m_per_ha": 3000,
        "engrais_kg_per_ha": 500,
        "engrais_type": "NPK + Micro-éléments",
        "irrigation_type": "Micro-aspersion / G.A.G"
    },
    "avocatier": {
        "seeds_per_ha": 400,
        "seed_unit": "arbres (plants)",
        "tuyaux_m_per_ha": 3000,
        "engrais_kg_per_ha": 500,
        "engrais_type": "NPK + Micro-éléments",
        "irrigation_type": "Micro-aspersion / G.A.G"
    },
    "safran": {
        "seeds_per_ha": 500000,
        "seed_unit": "bulbes (cormes)",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 200,
        "engrais_type": "Purin / NPK",
        "irrigation_type": "Gravitaire / Aspersion"
    },
    "cactus": {
        "seeds_per_ha": 1100,
        "seed_unit": "raquettes",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 150,
        "engrais_type": "Engrais organique",
        "irrigation_type": "Pluvial / Appoint"
    },
    "figuier de barbarie": {
        "seeds_per_ha": 1100,
        "seed_unit": "raquettes",
        "tuyaux_m_per_ha": 0,
        "engrais_kg_per_ha": 150,
        "engrais_type": "Engrais organique",
        "irrigation_type": "Pluvial / Appoint"
    },
    "default": {
        "seeds_per_ha": 25000,
        "seed_unit": "plants/graines",
        "tuyaux_m_per_ha": 3000,
        "engrais_kg_per_ha": 200,
        "engrais_type": "Engrais standard (NPK)",
        "irrigation_type": "goutte-à-goutte / standard"
    }
}

# Fonctions d'inférence
def tokenize(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    return text.split()

def encode_text(text, max_len):
    tokens = tokenize(text)
    seq = [word2idx.get(w, word2idx.get("<UNK>")) for w in tokens]
    if len(seq) < max_len:
        seq += [word2idx.get("<PAD>")] * (max_len - len(seq))
    else:
        seq = seq[:max_len]
    return seq

def extract_surface_ha(text):
    text = text.lower()
    # On cherche toutes les occurrences de surface (ha, hectar, hectare, hectares, etc.)
    matches = re.findall(r'(\d+(?:[.,]\d+)?)\s*(ha|hectar|hectare|hectares|m2|m²|metre|mètre)', text)
    if matches:
        # On prend la DERNIÈRE occurrence (la plus récente dans la discussion fusionnée)
        last_match = matches[-1]
        val = float(last_match[0].replace(',', '.'))
        unit = last_match[1]
        if 'm' in unit:
            return val / 10000.0 # m2 to ha
        else:
            return val
    return 1.0 # Par défaut 1 hectare
    
def extract_crop(text):
    text = text.lower()
    for crop in CROP_PROFILES.keys():
        if crop != "default" and crop in text:
            return crop
    return "default"


@app.post("/predict")
async def predict(query: Query):
    try:
        # 0. Nettoyage rapide pour détection de salutations
        clean_msg = query.message.lower().strip().replace('?', '').replace('!', '')
        
        # Détection de salutation simple
        if clean_msg in GREETINGS or len(clean_msg) < 3:
            return {
                "category": "greetings",
                "label": "Accueil",
                "solution": "Bonjour ! Je suis l'Agri-Agent, votre conseiller technique. Comment puis-je vous aider dans votre exploitation aujourd'hui ? (Irrigation, Énergie, ou Projet de Plantation)",
                "search_term": ""
            }

        # 1. Détection prioritaire par mots-clés (bypass LSTM pour cas ambigus)
        tokens = tokenize(query.message)
        msg_words = set(tokens)
        
        detected_categories = []
        final_search_terms = set()
        
        # Vérification des mots-clés
        if msg_words & DISEASE_KEYWORDS:
            detected_categories.append("maladie_traitement")
            final_search_terms.update(EXPERT_KNOWLEDGE["maladie_traitement"]["search_term"].split())
            
        if msg_words & PUMP_KEYWORDS:
            detected_categories.append("energie")
            final_search_terms.update(EXPERT_KNOWLEDGE["energie"]["search_term"].split())
            
        if msg_words & GAG_KEYWORDS:
            detected_categories.append("irrigation_gag")
            final_search_terms.update(EXPERT_KNOWLEDGE["irrigation_gag"]["search_term"].split())

        if msg_words & ASPERSION_KEYWORDS:
            detected_categories.append("irrigation_aspersion")
            final_search_terms.update(EXPERT_KNOWLEDGE["irrigation_aspersion"]["search_term"].split())

        if msg_words & PLANTATION_KEYWORDS:
            detected_categories.append("plantation")
            final_search_terms.update(EXPERT_KNOWLEDGE["plantation"]["search_term"].split())

        category = None
        if detected_categories:
            category = detected_categories[0]
            # Priorité absolue à plantation si détectée par mot-clé
            if "plantation" in detected_categories:
                category = "plantation"
        else:
            # Vérification de la pertinence des mots pour le LSTM
            known_words = [t for t in tokens if t in word2idx]
            if not known_words and len(tokens) > 0:
                return {
                    "category": "unknown", "label": "Incertain",
                    "solution": "Je n'ai pas reconnu de termes techniques dans votre message. Pouvez-vous préciser si votre demande concerne l'irrigation, le pompage ou la plantation ?",
                    "search_term": ""
                }

            # 2. Prédiction LSTM
            seq = encode_text(query.message, config['max_len'])
            X_tensor = torch.LongTensor([seq]) 
            with torch.no_grad():
                outputs = model(X_tensor)
                probs = torch.softmax(outputs, dim=1)
                confidence, predicted = torch.max(probs, 1)
                if confidence.item() < 0.45:
                    return {
                        "category": "unknown", "label": "Incertain",
                        "solution": "Je n'ai pas pu identifier précisément votre demande technique. Pourriez-vous préciser si vous parlez d'irrigation (goutte-à-goutte/aspersion), de pompage solaire, ou d'un projet de culture ?",
                        "search_term": ""
                    }
                category = le.inverse_transform([predicted.item()])[0]

        # 4. Récupération de la connaissance de l'expert
        knowledge = EXPERT_KNOWLEDGE.get(category, {
            "label": "Inconnu",
            "solution": "Je n'ai pas pu identifier précisément le problème. Pouvez-vous donner plus de détails ?",
            "search_term": ""
        })
        
        solution_text = knowledge["solution"]
        search_term = knowledge["search_term"]
        surface = extract_surface_ha(query.message)

        # Logique Numérique Dynamique pour Plantation
        if category == "plantation":
            crop = extract_crop(query.message)
            profile = CROP_PROFILES[crop]
            
            tuyaux = int(profile["tuyaux_m_per_ha"] * surface)
            engrais = int(profile["engrais_kg_per_ha"] * surface)
            plants = int(profile["seeds_per_ha"] * surface)
            
            crop_display_name = crop.capitalize() if crop != "default" else ""
            crop_text = f" de {crop_display_name}" if crop_display_name else ""
            
            solution_text = f"Projet de plantation{crop_text} sur {surface:.2f} hectare(s) :\n"
            solution_text += f"- Besoin de {plants} {profile['seed_unit']}\n"
            if tuyaux > 0:
                solution_text += f"- Besoin de {tuyaux} mètres de tuyaux ({profile['irrigation_type']})\n"
            solution_text += f"- Besoin de {engrais} kg d'engrais ({profile['engrais_type']})\n\n"
            solution_text += "Voici les équipements de notre catalogue qui correspondent à votre projet :"
            
            # Affiner le search_term avec la culture
            search_term = {
                "tomate": "semence tomate tuyau goutte irrigation engrais npk",
                "ble": "semence ble asperseur engrais azote",
                "blé": "semence ble asperseur engrais azote",
                "mais": "semence mais engrais uree asperseur",
                "maïs": "semence mais engrais uree asperseur",
                "avocat": "plant avocat tuyau asperseur engrais npk",
                "olivier": "plant olivier tuyau goutte engrais organique",
                "oranger": "plant oranger tuyau goutte engrais npk",
            }.get(crop, knowledge["search_term"])
        else:
            if detected_categories and len(detected_categories) > 1:
                label = "Besoins Multiples"
                solution_text = f"D'après votre message, voici les équipements adaptés pour votre exploitation de {surface:.2f} hectare(s) :"
                search_term = " ".join(list(final_search_terms))
            else:
                label = knowledge["label"]

        return {
            "category": category,
            "label": label if 'label' in locals() else knowledge["label"],
            "solution": solution_text,
            "search_term": search_term
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

# Guide Technique Détaillé : Agri-Agent

Ce document explique le fonctionnement interne du système d'intelligence artificielle d'AgriGros, avec des extraits de code pour chaque couche.

---

## 1. Le Modèle Deep Learning (LSTM)

Le "cerveau" de l'agent est un réseau de neurones récurrent de type **LSTM**. Il est conçu pour traiter des séquences de mots et comprendre leur sens global.

### Architecture du Modèle
Dans `agri_agent/model.py`, on définit comment les données circulent :

```python
class AgriLSTM(nn.Module):
    def __init__(self, vocab_size, embedding_dim, hidden_dim, num_classes):
        super(AgriLSTM, self).__init__()
        # 1. Transforme les mots en vecteurs mathématiques (Embeddings)
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=0)
        
        # 2. Le LSTM analyse la séquence (contexte temporel)
        self.lstm = nn.LSTM(embedding_dim, hidden_dim, batch_first=True)
        
        # 3. La couche finale décide de la catégorie (Maladie, Plantation, etc.)
        self.fc = nn.Linear(hidden_dim, num_classes)

    def forward(self, x):
        embedded = self.embedding(x)
        lstm_out, (hidden, cell) = self.lstm(embedded)
        # On ne garde que le dernier état "caché" qui contient tout le contexte
        return self.fc(hidden[-1])
```

---

## 2. Le Serveur d'Inférence (FastAPI)

Le fichier `agri_agent/main.py` expose le modèle via une API. C'est ici que se trouve la **logique métier dynamique**.

### Exemple : Détection de Surface et Calcul de Plantation
Si l'IA détecte une intention de "plantation", elle déclenche un calcul agronomique :

```python
@app.post("/predict")
async def predict(query: Query):
    # ... Inférence du modèle pour obtenir la 'category' ...

    if category == "plantation":
        # Extraction de la surface via Regex (ex: "1.5 ha" -> 1.5)
        surface = extract_surface_ha(query.message)
        
        # Calculs basés sur des normes agronomiques
        tuyaux = int(3000 * surface)   # 3000m par hectare
        engrais = int(200 * surface)   # 200kg par hectare
        plants = int(25000 * surface)  # 25000 graines/plants par hectare
        
        solution_text = f"Estimation pour {surface} ha :\n" \
                        f"- {plants} plants\n- {tuyaux}m de tuyaux\n- {engrais}kg d'engrais"
```

---

## 3. L'Intégration Backend (NestJS)

Le backend (`AiService`) ne se contente pas de relayer le message. Il enrichit la réponse avec de la **donnée réelle** issue du marketplace.

### Recherche avec Fuzzy Matching
Pour éviter que l'utilisateur ne trouve rien à cause d'une faute de frappe, nous utilisons la **Distance de Levenshtein** :

```typescript
// Extrait de backend/src/ai/ai.service.ts
private fuzzyMatch(userWord: string, productWord: string): number {
    // Calcule la différence entre deux mots
    const dist = this.levenshteinDistance(userWord, productWord);
    const maxLen = Math.max(userWord.length, productWord.length);
    
    // Si la distance est faible (1 ou 2 lettres), on accepte le produit
    const tolerance = maxLen <= 5 ? 1 : 2;
    return (dist <= tolerance) ? 8 : 0; 
}
```

---

## 4. L'Interface UI (React)

L'interface utilise un formatage spécial pour rendre les réponses de l'IA interactives.

### Rendu des Recommandations
Dans `AiAssistantPage.tsx`, on transforme les lignes commençant par `- [id:...]` en composants cliquables :

```tsx
{line.trim().startsWith('- ') && (
    <div 
        onClick={() => navigate(`/products/${productId}`)}
        className="product-card-suggested"
    >
        <span>{productName}</span>
        <button>Voir le produit</button>
    </div>
)}
```

---

## Résumé du flux de données
1. **Utilisateur** : "J'ai un problème de pucerons."
2. **NestJS** : Envoie le texte à Python (Port 8000).
3. **Python** : Prédit `category: 'parasite'`, calcule les solutions. Renvoie un `search_term: 'pesticide'`.
4. **NestJS** : Recherche "pesticide" dans la base SQL + Fuzzy Matching.
5. **App React** : Affiche la solution et les cartes produits interactives.

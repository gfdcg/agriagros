import pandas as pd
import torch
import torch.nn as nn
import torch.optim as optim
from sklearn.preprocessing import LabelEncoder
import pickle
import os
import re
from model import AgriLSTM

# 1. Charger les données
print("Chargement des données...")
df = pd.read_csv('agri_agent/data.csv')

# 2. Tokenisation et création du vocabulaire (Custom Text Processing)
print("Création du vocabulaire et tokenisation...")
def tokenize(text):
    # Minuscule et suppression ponctuation basique
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    return text.split()

# Construire le vocabulaire (word index)
word2idx = {"<PAD>": 0, "<UNK>": 1}
for text in df['text']:
    for word in tokenize(text):
        if word not in word2idx:
            word2idx[word] = len(word2idx)

vocab_size = len(word2idx)
MAX_LEN = 15 # Taille maximale d'une phrase d'entrée en nb de mots

# Convertir les textes en séquences d'index (Sequence padding)
def encode_text(text):
    tokens = tokenize(text)
    seq = [word2idx.get(w, word2idx["<UNK>"]) for w in tokens]
    # Padding / Truncating
    if len(seq) < MAX_LEN:
        seq += [word2idx["<PAD>"]] * (MAX_LEN - len(seq))
    else:
        seq = seq[:MAX_LEN]
    return seq

X = [encode_text(t) for t in df['text']]

# Encodage des labels
le = LabelEncoder()
y = le.fit_transform(df['label'])
num_classes = len(le.classes_)

# Sauvegarder le vocabulaire et l'encoder pour l'inférence
with open('agri_agent/vocab.pkl', 'wb') as f:
    pickle.dump(word2idx, f)
with open('agri_agent/label_encoder.pkl', 'wb') as f:
    pickle.dump(le, f)

# 3. Préparer pour PyTorch
X_train = torch.LongTensor(X)
y_train = torch.LongTensor(y)

# 4. Définir le modèle
embedding_dim = 32
hidden_dim = 64
model = AgriLSTM(vocab_size, embedding_dim, hidden_dim, num_classes)

# 5. Entraînement
criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=0.005)

print("Début de l'entraînement LSTM (Deep Learning Séquentiel)...")
epochs = 150 # Augmenté de 80 à 150 pour une meilleure précision sur 3 classes
for epoch in range(epochs):
    # Forward pass
    outputs = model(X_train)
    loss = criterion(outputs, y_train)
    
    # Backward and optimize
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()
    
    if (epoch+1) % 10 == 0:
        print(f'Epoch [{epoch+1}/{epochs}], Loss: {loss.item():.4f}')

# 6. Sauvegarder le modèle
torch.save(model.state_dict(), 'agri_agent/model.pth')
# Pour être compatible avec le chargement plus tard, on sauvegarde aussi les paramètres de structure
with open('agri_agent/model_config.pkl', 'wb') as f:
    pickle.dump({
        'vocab_size': vocab_size, 
        'embedding_dim': embedding_dim, 
        'hidden_dim': hidden_dim, 
        'num_classes': num_classes,
        'max_len': MAX_LEN
    }, f)

print("Modèle LSTM entraîné et sauvegardé avec succès !")

import torch
import pickle
import re
from model import AgriLSTM

# Chargement
with open('agri_agent/vocab.pkl', 'rb') as f:
    word2idx = pickle.load(f)
with open('agri_agent/label_encoder.pkl', 'rb') as f:
    le = pickle.load(f)
with open('agri_agent/model_config.pkl', 'rb') as f:
    config = pickle.load(f)

model = AgriLSTM(config['vocab_size'], config['embedding_dim'], config['hidden_dim'], config['num_classes'])
model.load_state_dict(torch.load('agri_agent/model.pth'))
model.eval()

def predict(msg):
    tokens = msg.lower().split()
    seq = [word2idx.get(w, word2idx["<UNK>"]) for w in tokens]
    if len(seq) < config['max_len']:
        seq += [word2idx["<PAD>"]] * (config['max_len'] - len(seq))
    X_tensor = torch.LongTensor([seq[:config['max_len']]])
    outputs = model(X_tensor)
    _, pred = torch.max(outputs, 1)
    return le.inverse_transform([pred.item()])[0]

# Demo
test_cases = [
    "mon installation de pivot est cassee",
    "je veux des tuyaux goutte a goutte",
    "panne de panneaux solaires",
    "j ai besoin d un asperseur"
]

print("=== DEMONSTRATION D'INTUITION IA ===")
for test in test_cases:
    res = predict(test)
    print(f"Phrase: '{test}'")
    print(f"IA a décidé : [{res.upper()}]")
    print("-" * 30)

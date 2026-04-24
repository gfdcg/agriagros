import torch
import pickle
import re
from model import AgriLSTM

with open('agri_agent/vocab.pkl', 'rb') as f:
    word2idx = pickle.load(f)
with open('agri_agent/label_encoder.pkl', 'rb') as f:
    le = pickle.load(f)
with open('agri_agent/model_config.pkl', 'rb') as f:
    config = pickle.load(f)

model = AgriLSTM(config['vocab_size'], config['embedding_dim'], config['hidden_dim'], config['num_classes'])
model.load_state_dict(torch.load('agri_agent/model.pth'))
model.eval()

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

test_messages = [
    "j ai besoin d un asperseur",
    "je veux des tuyaux goutte a goutte",
    "moteur en panne",
    "planter du ble"
]

for msg in test_messages:
    seq = encode_text(msg, config['max_len'])
    X_tensor = torch.LongTensor([seq])
    with torch.no_grad():
        outputs = model(X_tensor)
        probs = torch.softmax(outputs, dim=1)
        score, pred = torch.max(probs, 1)
        category = le.inverse_transform([pred.item()])[0]
        print(f"Message: '{msg}'")
        print(f"Predicted: {category} (Score: {score.item():.4f})")
        for i, class_name in enumerate(le.classes_):
            print(f"  - {class_name}: {probs[0][i].item():.4f}")
        print("-" * 30)

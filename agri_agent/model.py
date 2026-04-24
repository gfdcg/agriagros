import torch
import torch.nn as nn

class AgriLSTM(nn.Module):
    def __init__(self, vocab_size, embedding_dim, hidden_dim, num_classes):
        super(AgriLSTM, self).__init__()
        # Couche d'Embedding (Apprentissage à la volée des Word Embeddings)
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=0)
        
        # Couche Recurrente LSTM (Capture le contexte séquentiel)
        self.lstm = nn.LSTM(embedding_dim, hidden_dim, batch_first=True, num_layers=1)
        
        # Régularisation
        self.dropout = nn.Dropout(0.3)
        
        # Couche de classification finale
        self.fc = nn.Linear(hidden_dim, num_classes)
        
    def forward(self, x):
        # x : batch_size, seq_len
        # Passage aux embeddings
        embedded = self.embedding(x)
        
        # embedded : batch_size, seq_len, embedding_dim
        # Passage dans le LSTM
        lstm_out, (hidden, cell) = self.lstm(embedded)
        
        # hidden : num_layers, batch_size, hidden_dim
        # On utilise le dernier état caché (hidden layer de la séquence)
        out = self.dropout(hidden[-1])
        out = self.fc(out)
        return out

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import axios from 'axios';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: Date;
}

export default function AiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'agent',
      content: 'Bonjour ! Je suis votre Agri-Agent. Comment puis-je vous aider aujourd\'hui avec vos cultures ou vos équipements ?',
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:3000/ai/chat', {
        message: userMessage.content,
        history: messages.map(m => ({ role: m.role, content: m.content }))
      });

      const agentMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: response.data.text,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, agentMessage]);
    } catch (error) {
      console.error('Error calling AI agent:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: 'Désolé, j\'ai rencontré un problème technique. Veuillez réessayer plus tard.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
          isOpen ? 'bg-red-500 rotate-90' : 'bg-green-600'
        }`}
      >
        {isOpen ? (
          <X className="text-white w-6 h-6" />
        ) : (
          <MessageCircle className="text-white w-7 h-7" />
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-[400px] h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="bg-green-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg leading-tight">Agri-Agent</h3>
                <p className="text-xs text-green-100 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Expert Agronome & Commercial
                </p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-1 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'agent' && (
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-green-700" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] p-4 rounded-2xl text-sm shadow-sm transition-all ${
                    msg.role === 'user'
                      ? 'bg-green-600 text-white rounded-tr-none'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                  }`}
                >
                  <div className="space-y-2">
                    {msg.content.split('\n').map((line, i) => {
                      if (line.startsWith('1. Problème détecté :')) {
                        return <h4 key={i} className="font-bold text-green-700 flex items-center gap-2 mt-1">
                          <span className="w-1 h-4 bg-green-500 rounded-full"></span>
                          {line.replace('1. Problème détecté :', '').trim()}
                        </h4>;
                      }
                      if (line.startsWith('2. Solution proposée :')) {
                        return <p key={i} className="font-semibold text-gray-700 mt-2 border-t pt-2 border-gray-100 italic">
                          {line.replace('2. Solution proposée :', '').trim()}
                        </p>;
                      }
                      if (line.startsWith('3. Produits recommandés :')) {
                        return <div key={i} className="mt-3 pt-2 border-t border-gray-100">
                          <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">Produits suggérés</p>
                        </div>;
                      }
                      if (line.trim().startsWith('- ')) {
                        return <div key={i} className="flex items-center gap-2 bg-green-50/50 p-2 rounded-lg border border-green-100 mb-1 hover:bg-green-50 transition-colors cursor-pointer">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-green-900 font-medium">{line.replace('- ', '').trim()}</span>
                        </div>;
                      }
                      return <p key={i} className="leading-relaxed">{line}</p>;
                    })}
                  </div>
                  <p className={`text-[10px] mt-2 opacity-60 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 justify-start items-center">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center animate-spin">
                  <Loader2 className="w-4 h-4 text-green-700" />
                </div>
                <div className="bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100 text-xs text-gray-500 italic">
                  L'agent réfléchit...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-gray-100">
            <div className="relative flex items-center">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Posez votre question (ex: problème d'irrigation)..."
                className="w-full pl-4 pr-12 py-3 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!message.trim() || isLoading}
                className="absolute right-2 p-2 text-green-600 hover:text-green-700 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[10px] text-center text-gray-400 mt-2">
              L'IA peut faire des erreurs. Vérifiez les produits avant tout achat.
            </p>
          </form>
        </div>
      )}
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}

export default function AiAssistantPage() {
    const navigate = useNavigate();
    const [messages, setMessages] = useState<Message[]>([
        {
            role: 'assistant',
            content: "Bonjour ! Je suis votre Agri-Agent personnel. Je peux diagnostiquer vos problèmes de culture et vous recommander les meilleurs produits. Comment puis-je vous aider aujourd'hui ?",
            timestamp: new Date(),
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = { role: 'user', content: input, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await axios.post('http://localhost:3000/ai/chat', { message: input, history: messages });
            const assistantMsg: Message = {
                role: 'assistant',
                content: response.data.text,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            console.error('Error calling AI:', error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Désolé, je rencontre une difficulté technique. Vérifiez que les serveurs sont bien lancés.",
                timestamp: new Date()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100-80px)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex flex-col h-[700px]">
                    {/* Header */}
                    <div className="bg-emerald-600 p-6 flex items-center gap-4 text-white">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shadow-inner">
                            <span className="text-2xl">🤖</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold leading-none">Assistant Agronome Intelligent</h2>
                            <p className="text-emerald-100 text-sm mt-1">Épaulé par votre modèle de Deep Learning local</p>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-sm ${
                                        msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-600 border border-emerald-100'
                                    }`}>
                                        {msg.role === 'user' ? 'U' : '🤖'}
                                    </div>
                                    <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                                        msg.role === 'user' 
                                            ? 'bg-emerald-600 text-white rounded-tr-none' 
                                            : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                                    }`}>
                                        <div className="space-y-3">
                                            {msg.content.split('\n').map((line, i) => {
                                                if (line.startsWith('1. Problème détecté :')) {
                                                    return <div key={i} className="font-bold text-lg text-emerald-800 flex items-center gap-2 mb-2">
                                                        <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
                                                        {line.replace('1. Problème détecté :', '').trim()}
                                                    </div>;
                                                }
                                                if (line.startsWith('2. Solution proposée :')) {
                                                    return <div key={i} className="bg-emerald-50 p-3 rounded-xl border border-emerald-100 text-emerald-900 italic">
                                                        {line.replace('2. Solution proposée :', '').trim()}
                                                    </div>;
                                                }
                                                if (line.startsWith('3. Produits recommandés :')) {
                                                    return <div key={i} className="mt-4">
                                                        <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Produits disponibles</p>
                                                    </div>;
                                                }
                                                if (line.trim().startsWith('- ')) {
                                                    const match = line.match(/\[id:(\d+)\]\s*(.*)/);
                                                    if (match) {
                                                        const [_, id, name] = match;
                                                        return <div 
                                                            key={i} 
                                                            onClick={() => navigate(`/products/${id}`)}
                                                            className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 mb-2 hover:border-emerald-300 hover:bg-emerald-50 transition-all group cursor-pointer shadow-sm"
                                                        >
                                                            <div className="w-6 h-6 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                                            </div>
                                                            <span className="font-bold text-slate-700 group-hover:text-emerald-700">{name}</span>
                                                            <svg className="w-4 h-4 ml-auto text-slate-300 group-hover:text-emerald-500 transition-all opacity-0 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
                                                        </div>;
                                                    }
                                                }
                                                return <p key={i}>{line}</p>;
                                            })}
                                        </div>
                                        <div className={`text-[10px] mt-2 opacity-50 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex gap-2 items-center">
                                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
                                    <span className="text-xs text-slate-400 ml-2">Analyse complexe en cours...</span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-6 bg-white border-t border-slate-100">
                        <div className="flex gap-4">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Décrivez votre problème agricole (ex: mes feuilles jaunissent)..."
                                className="flex-1 bg-slate-50 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                            >
                                Analyser
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

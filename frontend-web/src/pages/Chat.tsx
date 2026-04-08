import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { getFullImageUrl } from '../utils/image';
import { useAuth } from '../context/AuthContext';

interface User {
    id: number;
    email: string;
}

interface Message {
    id: number;
    content: string;
    senderId: number;
    receiverId: number;
    createdAt: string;
    sender: User;
    receiver: User;
    productId?: number;
    product?: any;
}

interface Conversation {
    otherUser: User;
    lastMessage: Message;
}

export default function Chat() {
    const { user } = useAuth();
    const [searchParams] = useSearchParams();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Product Context State
    const [productContext, setProductContext] = useState<any>(null);

    // Initial load
    useEffect(() => {
        fetchConversations();
        const urlUserId = searchParams.get('userId');
        const urlProductId = searchParams.get('productId');

        if (urlUserId) {
            setSelectedUserId(parseInt(urlUserId));
        }

        if (urlProductId) {
            fetchProductContext(parseInt(urlProductId));
        }
    }, [searchParams]);

    const fetchProductContext = async (productId: number) => {
        try {
            const res = await api.get(`/products/${productId}`);
            setProductContext(res.data);
            // Optional: Set default message
            // setNewMessage(`Hi, I'm interested in ${res.data.name}...`); 
        } catch (err) {
            console.error('Failed to fetch product context', err);
        }
    };

    // Poll for messages when a user is selected
    useEffect(() => {
        let interval: any;
        if (selectedUserId) {
            setProductContext(null); // Clear context when switching users
            fetchMessages(selectedUserId); // Initial fetch
            interval = setInterval(() => {
                fetchMessages(selectedUserId);
            }, 3000); // Poll every 3 seconds
        }
        return () => clearInterval(interval);
    }, [selectedUserId]);

    // Scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/messages');
            // Group messages by other user
            const msgs: Message[] = res.data;
            const conversationMap = new Map<number, Conversation>();

            msgs.forEach(msg => {
                const isSender = msg.senderId === user?.id;
                const otherUser = isSender ? msg.receiver : msg.sender;

                // We want the last message, list is ordered by date asc, so just overwrite
                conversationMap.set(otherUser.id, {
                    otherUser: otherUser,
                    lastMessage: msg
                });
            });

            setConversations(Array.from(conversationMap.values()).sort((a, b) =>
                new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime()
            ));
        } catch (err) {
            console.error('Failed to fetch conversations', err);
        }
    };

    const fetchMessages = async (otherId: number) => {
        try {
            const res = await api.get(`/messages/conversation/${otherId}`);
            setMessages(res.data);

            // Auto-set product context if any message has it and we don't have one yet
            const msgWithProduct = res.data.findLast((m: any) => m.productId);
            if (msgWithProduct && !productContext) {
                setProductContext(msgWithProduct.product);
            }
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUserId || !newMessage.trim()) return;

        try {
            const urlProductId = searchParams.get('productId');
            await api.post('/messages', {
                receiverId: selectedUserId,
                content: newMessage,
                productId: productContext?.id || (urlProductId ? parseInt(urlProductId) : undefined)
            });
            setNewMessage('');
            fetchMessages(selectedUserId); // Refresh immediately
            fetchConversations(); // Update sidebar list
        } catch (err) {
            console.error('Failed to send message', err);
        }
    };

    // If url has userId but no previous conversation exists, we need to show a blank state or "Start chatting"
    // The current fetchConversations logic only shows existing ones. 
    // We might need to manually add a "phantom" conversation if selectedUserId is not in the list?
    // For now, let's just rely on the main view.

    return (
        <div className="min-h-screen bg-slate-50 pt-6 pb-12">
            <div className="max-w-6xl mx-auto px-6 h-[calc(100vh-6rem)]">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-full flex border border-slate-200">

                    {/* Sidebar */}
                    <div className="w-80 border-r border-slate-100 bg-slate-50 flex flex-col">
                        <div className="p-4 border-b border-slate-100 bg-white">
                            <h2 className="font-bold text-slate-800 text-lg">Messages</h2>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            {conversations.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm">
                                    Aucune conversation pour le moment
                                </div>
                            ) : (
                                conversations.map(conv => (
                                    <button
                                        key={conv.otherUser.id}
                                        onClick={() => setSelectedUserId(conv.otherUser.id)}
                                        className={`w-full p-4 text-left hover:bg-white transition-colors border-b border-slate-100 ${selectedUserId === conv.otherUser.id ? 'bg-white border-l-4 border-l-emerald-500 shadow-sm' : ''
                                            }`}
                                    >
                                        <div className="font-bold text-slate-900 truncate">{conv.otherUser.email}</div>
                                        <div className="text-xs text-slate-500 mt-1 truncate">
                                            {conv.lastMessage.senderId === user?.id ? 'Vous: ' : ''}
                                            {conv.lastMessage.content}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="flex-1 flex flex-col bg-white">
                        {selectedUserId ? (
                            <>
                                {/* Header */}
                                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                                            #
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">Utilisateur #{selectedUserId}</h3>
                                        </div>
                                    </div>
                                </div>

                                {/* Product Context Card */}
                                {productContext && (
                                    <div className="bg-emerald-50 border-b border-emerald-100 p-3 flex items-center gap-4 animate-in slide-in-from-top-2">
                                        <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0 border border-emerald-200">
                                            {productContext.images?.[0] ? (
                                                <img src={getFullImageUrl(productContext.images[0])} alt={productContext.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-slate-50 text-emerald-200">
                                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-0.5">Demande sur</div>
                                            <div className="font-bold text-slate-900 truncate">{productContext.name}</div>
                                            <div className="text-sm text-slate-500">
                                                <span className="font-semibold text-emerald-600">{productContext.pricePerUnit} MAD</span>/ carton • Stock: {productContext.stock}
                                            </div>
                                        </div>
                                        <Link to={`/products/${productContext.id}`} className="btn-secondary text-xs py-1.5 px-3 whitespace-nowrap">
                                            Voir le produit
                                        </Link>
                                    </div>
                                )}

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                                    {messages.map(msg => {
                                        const isMe = msg.senderId === user?.id;
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                <div className={`max-w-[70%] rounded-2xl px-4 py-3 shadow-sm ${isMe
                                                    ? 'bg-emerald-600 text-white rounded-br-none'
                                                    : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                                                    }`}>
                                                    {msg.product && (
                                                        <div className={`mb-2 p-2 rounded-lg text-xs flex items-center gap-2 border ${isMe ? 'bg-emerald-700/50 border-emerald-500/30' : 'bg-slate-50 border-slate-100'}`}>
                                                            <div className="w-8 h-8 rounded bg-white flex-shrink-0 overflow-hidden border border-slate-100">
                                                                {msg.product.images?.[0] ? (
                                                                    <img src={msg.product.images[0]} alt="" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className={`font-bold truncate ${isMe ? 'text-emerald-50' : 'text-slate-900'}`}>{msg.product.name}</div>
                                                                <div className={isMe ? 'text-emerald-100/70' : 'text-slate-500'}>{msg.product.pricePerUnit} MAD/{msg.product.unit}</div>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <p className="text-sm">{msg.content}</p>
                                                    <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-200' : 'text-slate-400'}`}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Input */}
                                <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-white">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            className="input flex-1"
                                            placeholder="Écrivez un message..."
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            autoFocus
                                        />
                                        <button
                                            type="submit"
                                            className="btn-primary px-6"
                                            disabled={!newMessage.trim()}
                                        >
                                            Envoyer
                                        </button>
                                    </div>
                                </form>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">Choisir une conversation</h3>
                                <p>Sélectionnez quelqu'un à gauche ou commencez une nouvelle conversation depuis la page d'un produit.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

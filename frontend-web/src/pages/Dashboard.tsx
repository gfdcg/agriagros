import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Message {
    id: number;
    content: string;
    senderId: number;
    createdAt: string;
    sender: { email: string };
    product?: { name: string; images: string[] };
}

interface Stats {
    totalSales?: number;
    activeListings?: number;
    pendingOrders?: number;
    totalSpent?: number;
    activeOrders?: number;
    reviewsGiven?: number;
}

export default function Dashboard() {
    const { user } = useAuth();
    const [recentMessages, setRecentMessages] = useState<Message[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [loadingStats, setLoadingStats] = useState(true);

    useEffect(() => {
        fetchRecentMessages();
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            console.log('Fetching stats from:', api.defaults.baseURL + '/dashboard/stats');
            const res = await api.get('/dashboard/stats');
            setStats(res.data);
        } catch (err: any) {
            console.error('Failed to fetch stats', err.message);
        } finally {
            setLoadingStats(false);
        }
    };

    const fetchRecentMessages = async () => {
        try {
            console.log('Fetching messages from:', api.defaults.baseURL + '/messages');
            const res = await api.get('/messages');
            const allMessages = Array.isArray(res.data) ? res.data : [];
            const uniqueSenders = new Map();
            const recent = [];

            for (const msg of allMessages) {
                if (!msg || !msg.senderId) continue;
                if (msg.senderId !== user?.id && !uniqueSenders.has(msg.senderId)) {
                    uniqueSenders.set(msg.senderId, true);
                    recent.push(msg);
                }
                if (recent.length >= 3) break;
            }
            setRecentMessages(recent);
        } catch (err: any) {
            console.error('Failed to fetch conversations', err.message);
        }
    };

    const isSeller = user?.role === 'SELLER';

    return (
        <div className="min-h-screen bg-[#f1f5f9] text-slate-900 pb-20 font-inter">
            {/* High-End Header */}
            <div className="bg-white border-b border-slate-200/60 pt-16 pb-12 px-6 sticky top-0 z-10 backdrop-blur-md bg-white/80">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                    {isSeller ? 'Espace Vendeur' : 'Espace Acheteur'}
                                </span>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            </div>
                            <h1 className="text-5xl font-black tracking-tighter mb-2">
                                Bonjour, <span className="bg-gradient-to-r from-slate-900 to-slate-500 bg-clip-text text-transparent">{user?.email?.split('@')[0] || 'Utilisateur'}</span>
                            </h1>
                            <p className="text-slate-400 font-medium">Voici l'état de votre activité sur Agrigros.</p>
                        </div>
                        <div className="flex gap-4">
                            {isSeller ? (
                                <Link to="/products" className="group relative bg-slate-900 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-2xl shadow-slate-900/20 hover:-translate-y-1 transition-all active:scale-95 overflow-hidden">
                                    <div className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out -z-10"></div>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
                                    Ajouter un produit
                                </Link>
                            ) : (
                                <Link to="/" className="group bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-2xl shadow-emerald-600/20 hover:-translate-y-1 transition-all active:scale-95">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                    Explorer le marché
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Visual Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
                    {isSeller ? (
                        <>
                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-emerald-500/5 hover:shadow-emerald-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white group-hover:rotate-12 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Ventes totales</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-emerald-700 transition-colors">
                                        {loadingStats ? '...' : `${stats?.totalSales?.toLocaleString() || 0}`}
                                        <span className="text-lg ml-1 opacity-40">MAD</span>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3">
                                        <div className="flex -space-x-2">
                                            {[1, 2, 3].map(i => <div key={i} className="w-5 h-5 rounded-full border-2 border-white bg-slate-100"></div>)}
                                        </div>
                                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">+12% ce mois</span>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-blue-500/5 hover:shadow-blue-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-500 group-hover:text-white group-hover:-rotate-12 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Produits actifs</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-blue-700 transition-colors">
                                        {loadingStats ? '...' : stats?.activeListings || 0}
                                    </div>
                                    <div className="mt-6 flex items-center gap-2">
                                        <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-blue-500 w-[70%]"></div>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400">70% capacité</span>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-amber-500/5 hover:shadow-amber-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Commandes en attente</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-amber-700 transition-colors">
                                        {loadingStats ? '...' : stats?.pendingOrders || 0}
                                    </div>
                                    <div className="mt-6 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                                        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Action requise</span>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-emerald-500/5 hover:shadow-emerald-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white group-hover:rotate-12 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Total dépensé</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-emerald-700 transition-colors">
                                        {loadingStats ? '...' : `${stats?.totalSpent?.toLocaleString() || 0}`}
                                        <span className="text-lg ml-1 opacity-40">MAD</span>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3">
                                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 w-[45%]"></div>
                                        </div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase">Budget</span>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-blue-500/5 hover:shadow-blue-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-500 group-hover:text-white group-hover:-rotate-12 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Commandes actives</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-blue-700 transition-colors">
                                        {loadingStats ? '...' : stats?.activeOrders || 0}
                                    </div>
                                    <div className="mt-6 flex items-center gap-2">
                                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Suivi livraison</span>
                                    </div>
                                </div>
                            </div>

                            <div className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-amber-500/5 hover:shadow-amber-500/20 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                <div className="relative z-10">
                                    <div className="absolute top-0 right-0 w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 group-hover:bg-amber-500 group-hover:text-white group-hover:scale-110 transition-all duration-500 shadow-sm">
                                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>
                                    </div>
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-2">Avis donnés</h4>
                                    <div className="text-4xl font-black text-slate-900 tracking-tighter group-hover:text-amber-700 transition-colors">
                                        {loadingStats ? '...' : stats?.reviewsGiven || 0}
                                    </div>
                                    <div className="mt-6 flex gap-1">
                                        {[1, 2, 3, 4, 5].map(i => <div key={i} className="w-2 h-2 rounded-full bg-amber-400/30"></div>)}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 items-start">
                    {/* Activity Section */}
                    <div className="space-y-12">
                        {/* Interactive Elevation Actions */}
                        <section>
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8 px-2">Actions rapides</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                {isSeller ? (
                                    <>
                                        <Link to="/products" className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-slate-200/20 hover:shadow-emerald-500/10 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            <div className="relative z-10">
                                                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 shadow-sm">
                                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                                </div>
                                                <h3 className="text-xl font-black text-slate-900 mb-2">Gérer les produits</h3>
                                                <p className="text-sm text-slate-400 font-medium leading-relaxed">Gérez vos produits et suivez votre stock en temps réel.</p>
                                            </div>
                                        </Link>

                                        <Link to="/orders" className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-slate-200/20 hover:shadow-blue-500/10 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            <div className="relative z-10">
                                                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white transition-all duration-500 shadow-sm">
                                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                                </div>
                                                <h3 className="text-xl font-black text-slate-900 mb-2">Suivre les commandes</h3>
                                                <p className="text-sm text-slate-400 font-medium leading-relaxed">Consultez et validez les nouvelles commandes de vos clients.</p>
                                            </div>
                                        </Link>
                                    </>
                                ) : (
                                    <>
                                        <Link to="/" className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-slate-200/20 hover:shadow-emerald-500/10 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            <div className="relative z-10">
                                                <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6 group-hover:scale-110 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500 shadow-sm">
                                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                                </div>
                                                <h3 className="text-xl font-black text-slate-900 mb-2">Parcourir les produits</h3>
                                                <p className="text-sm text-slate-400 font-medium leading-relaxed">Trouvez les meilleures offres directement du producteur.</p>
                                            </div>
                                        </Link>

                                        <Link to="/orders" className="group relative bg-white/40 backdrop-blur-2xl p-8 rounded-[2.5rem] border border-white/60 shadow-2xl shadow-slate-200/20 hover:shadow-blue-500/10 transition-all duration-700 hover:-translate-y-2 overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                                            <div className="relative z-10">
                                                <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:scale-110 group-hover:bg-blue-500 group-hover:text-white transition-all duration-500 shadow-sm">
                                                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                                </div>
                                                <h3 className="text-xl font-black text-slate-900 mb-2">Mes commandes</h3>
                                                <p className="text-sm text-slate-400 font-medium leading-relaxed">Suivez l'état de vos commandes et votre historique d'achats.</p>
                                            </div>
                                        </Link>
                                    </>
                                )}
                            </div>
                        </section>

                        {/* Performance State of the Art Visualization */}
                        <section>
                            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8 px-2">{isSeller ? 'Analyse des performances' : 'Activité récente'}</h2>
                            <div className="bg-white/40 backdrop-blur-2xl rounded-[3rem] border border-white/60 p-12 overflow-hidden relative group shadow-2xl shadow-slate-200/20">
                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                                <div className="flex items-center justify-between mb-10 relative z-10">
                                    <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-slate-200 w-1/2 animate-shimmer"></div>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="px-3 py-1 rounded-full bg-emerald-50 text-[10px] font-black text-emerald-600 uppercase tracking-widest border border-emerald-100">En direct</div>
                                        <div className="px-3 py-1 rounded-full bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border border-slate-100">7D</div>
                                    </div>
                                </div>
                                <div className="space-y-6 relative z-10">
                                    <div className="flex items-end gap-3 h-48">
                                        {[40, 70, 50, 90, 60, 85, 30, 45, 75, 55, 65, 80].map((h, i) => (
                                            <div key={i} className="flex-1 bg-slate-50 rounded-t-xl relative group/bar overflow-hidden">
                                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-xl transition-all duration-1000 ease-out delay-[i*50ms] group-hover/bar:from-emerald-600 group-hover/bar:to-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)]" style={{ height: `${h}%` }}></div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="pt-6 border-t border-slate-100 flex justify-between">
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-300">Janvier</div>
                                        <div className="text-[10px] font-black uppercase tracking-widest text-slate-200">Décembre</div>
                                    </div>
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-700 z-20">
                                    <div className="text-center p-8 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                                        <div className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-slate-900/40 rotate-12 group-hover:rotate-0 transition-transform duration-700">
                                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                                        </div>
                                        <h3 className="text-xl font-black text-slate-900 mb-2 italic">Vue d'ensemble</h3>
                                        <p className="text-sm text-slate-500 font-medium max-w-[200px] leading-relaxed">Analyses avancées et graphiques en temps réel bientôt disponibles.</p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* Premium Messenger Sidebar */}
                    <aside>
                        <div className="bg-white/40 backdrop-blur-2xl rounded-[3rem] border border-white/60 p-8 shadow-2xl shadow-slate-200/20 lg:sticky lg:top-48 overflow-hidden group/sidebar">
                            <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 via-transparent to-transparent opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-1000"></div>

                            <div className="relative z-10 flex items-center justify-between mb-10">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Messages</h2>
                                    <div className="flex items-center gap-1.5 mt-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">En ligne</span>
                                    </div>
                                </div>
                                <Link to="/chat" className="w-12 h-12 rounded-2xl bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center text-slate-900 hover:bg-slate-900 hover:text-white transition-all duration-500 group/btn">
                                    <svg className="w-6 h-6 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                </Link>
                            </div>

                            <div className="space-y-4 relative z-10">
                                {recentMessages.length > 0 ? (
                                    recentMessages.map(msg => (
                                        <Link key={msg.id} to={`/chat?userId=${msg.senderId}`} className="group/msg block p-6 rounded-[2rem] hover:bg-white border border-transparent hover:border-white hover:shadow-2xl hover:shadow-slate-200/40 transition-all duration-500">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="relative">
                                                    <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-lg font-black text-slate-900 shadow-inner group-hover/msg:scale-110 group-hover/msg:bg-emerald-50 group-hover/msg:text-emerald-700 transition-all duration-500">
                                                        {msg.sender?.email?.[0]?.toUpperCase() || '?'}
                                                    </div>
                                                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full border-4 border-white bg-emerald-500 shadow-sm"></div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <p className="text-[13px] font-black text-slate-900 truncate">
                                                            {msg.sender?.email?.split('@')[0] || 'Inconnu'}
                                                        </p>
                                                        <span className="text-[10px] font-black text-slate-300 uppercase letter-spacing-widest">
                                                            {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short' }) : ''}
                                                        </span>
                                                    </div>
                                                    {msg.product && (
                                                        <div className="flex items-center gap-1.5 overflow-hidden">
                                                            <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
                                                            <span className="text-[10px] font-bold text-emerald-600 truncate">
                                                                {msg.product.name}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <p className="text-[12px] text-slate-500 font-medium leading-relaxed line-clamp-2 pl-4 border-l-2 border-slate-100 group-hover/msg:border-emerald-500 transition-colors duration-500">
                                                {msg.content}
                                            </p>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="text-center py-12 px-6">
                                        <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-slate-200">
                                            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                        </div>
                                        <h3 className="text-sm font-black text-slate-900 mb-2">Aucune conversation</h3>
                                        <p className="text-xs text-slate-400 font-medium">Vos prochaines discussions apparaîtront ici.</p>
                                    </div>
                                )}
                            </div>

                            <Link to="/chat" className="mt-8 w-full bg-slate-50 hover:bg-slate-900 hover:text-white text-slate-900 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all text-center block">
                                Voir tous les messages
                            </Link>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}

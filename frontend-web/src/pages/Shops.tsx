import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getFullImageUrl } from '../utils/image';

interface Shop {
    id: number;
    name: string;
    description: string;
    logoUrl: string | null;
    isVerified: boolean;
    owner: {
        email: string;
    };
}

export default function Shops() {
    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchShops = async () => {
            try {
                const response = await api.get('/shops');
                setShops(response.data);
            } catch (error) {
                console.error('Failed to fetch shops', error);
            } finally {
                setLoading(false);
            }
        };
        fetchShops();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Nos boutiques</h1>
                    <p className="text-slate-500 text-lg max-w-2xl leading-relaxed">
                        Découvrez les producteurs et vendeurs de confiance sur Agrigros.
                        Explorez leurs boutiques pour trouver les meilleurs produits agricoles.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse bg-white rounded-3xl p-8 h-64 border border-slate-100 shadow-sm"></div>
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {shops.map((shop) => (
                        <Link
                            key={shop.id}
                            to={`/shop/${shop.id}`}
                            className="group bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-100 transition-all duration-300"
                        >
                            <div className="flex items-start gap-6 mb-6">
                                <div className="w-20 h-20 bg-emerald-50 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-100 transition-colors overflow-hidden">
                                    {shop.logoUrl ? (
                                        <img src={getFullImageUrl(shop.logoUrl)} alt={shop.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-3xl font-black text-emerald-600 uppercase">
                                            {shop.name?.charAt(0) || '?'}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-bold text-slate-900 truncate group-hover:text-emerald-700 transition-colors">
                                            {shop.name || 'Boutique sans nom'}
                                        </h3>
                                        {shop.isVerified && (
                                            <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0" title="Vendeur vérifié">
                                                <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider truncate mb-2">
                                        Vendeur: {shop.owner?.email?.split('@')[0] || 'Inconnu'}
                                    </p>
                                    <span className="inline-block px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-black uppercase rounded-lg border border-slate-100 group-hover:bg-emerald-50 group-hover:text-emerald-600 group-hover:border-emerald-100 transition-colors">
                                        Voir la boutique →
                                    </span>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed italic">
                                {shop.description || "Cette boutique n'a pas encore de description."}
                            </p>
                        </Link>
                    ))}
                </div>
            )}

            {!loading && shops.length === 0 && (
                <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                    <div className="text-6xl mb-6">🏪</div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Aucune boutique trouvée</h3>
                    <p className="text-slate-500">Revenez plus tard pour découvrir de nouveaux vendeurs.</p>
                </div>
            )}
        </div>
    );
}

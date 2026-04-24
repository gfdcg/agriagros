import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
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
        createdAt: string;
    };
    _count: {
        products: number;
    };
}

interface Product {
    id: number;
    name: string;
    pricePerUnit: number;
    unit: string;
    stock: number;
    piecesPerCarton: number;
    images: string[];
    category: { id: number; name: string };
}

export default function SellerProfile() {
    const { id } = useParams();
    const [shop, setShop] = useState<Shop | null>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    useEffect(() => {
        if (id) {
            fetchShop();
            fetchShopProducts();
        }
    }, [id]);

    const fetchShop = async () => {
        try {
            const res = await api.get(`/shops/${id}`);
            setShop(res.data);
        } catch (err) {
            console.error('Failed to fetch shop');
        }
    };

    const fetchShopProducts = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/products?shopId=${id}`);
            setProducts(Array.isArray(res.data) ? res.data : []);
        } catch (err) {
            console.error('Failed to fetch shop products');
        } finally {
            setLoading(false);
        }
    };

    const shopCategories = products.reduce((acc: { id: number, name: string }[], product) => {
        if (product.category && !acc.find(cat => cat.id === product.category.id)) {
            acc.push({ id: product.category.id, name: product.category.name });
        }
        return acc;
    }, []);

    const filteredProducts = selectedCategory === 'all'
        ? products
        : products.filter(p => p.category?.id.toString() === selectedCategory);

    if (loading) return <div className="p-12 text-center">Chargement...</div>;
    if (!shop) return <div className="p-12 text-center">Cette boutique est introuvable.</div>;

    return (
        <div className="min-h-screen bg-[#f8fafc]">
            {/* Header */}
            <div className="bg-white border-b border-slate-100 shadow-sm relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-emerald-50/50 to-transparent pointer-events-none"></div>
                <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
                    <div className="flex flex-col md:flex-row items-center gap-10">
                        <div className="w-32 h-32 rounded-[32px] bg-white p-1 shadow-2xl border border-slate-100 relative group-hover:scale-105 transition-transform duration-500 flex-shrink-0">
                            <div className="w-full h-full rounded-[28px] bg-emerald-50 flex items-center justify-center text-5xl font-black text-emerald-600 overflow-hidden shadow-inner">
                                {shop.logoUrl ? (
                                    <img src={getFullImageUrl(shop.logoUrl)} className="w-full h-full object-cover" alt={shop.name} />
                                ) : (
                                    shop.name?.charAt(0) || '?'
                                )}
                            </div>
                            {shop.isVerified && (
                                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-500 rounded-full border-4 border-white flex items-center justify-center shadow-lg" title="Vendeur vérifié">
                                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                                </div>
                            )}
                        </div>
                        <div className="text-center md:text-left flex-1">
                            <h1 className="text-4xl lg:text-5xl font-black text-slate-900 mb-3 tracking-tight">
                                {shop.name}
                            </h1>
                            <p className="text-slate-500 text-lg max-w-2xl mb-6 leading-relaxed font-medium">
                                {shop.description || "Bienvenue dans notre boutique. Découvrez nos produits frais et de qualité."}
                            </p>
                            <div className="flex flex-wrap justify-center md:justify-start gap-4">
                                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-sm font-bold text-slate-600">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                    Membre depuis le {new Date(shop.owner.createdAt).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100 text-sm font-bold text-emerald-700">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                    {products.length} Produits disponibles
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Category Navigation */}
                {shopCategories.length > 0 && (
                    <div className="mb-12">
                        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Filtrer par catégorie</h3>
                        <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar">
                            <button
                                onClick={() => setSelectedCategory('all')}
                                className={`px-8 py-3 rounded-2xl text-sm font-black transition-all whitespace-nowrap shadow-sm border ${selectedCategory === 'all'
                                    ? 'bg-slate-900 text-white border-slate-900 shadow-xl shadow-slate-900/10'
                                    : 'bg-white text-slate-600 border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30'
                                    }`}
                            >
                                Tous les produits
                            </button>
                            {shopCategories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id.toString())}
                                    className={`px-8 py-3 rounded-2xl text-sm font-black transition-all whitespace-nowrap shadow-sm border ${selectedCategory === cat.id.toString()
                                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xl shadow-emerald-600/10'
                                        : 'bg-white text-slate-600 border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30'
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {filteredProducts.map(product => (
                        <Link
                            to={`/products/${product.id}`}
                            key={product.id}
                            className="group relative bg-white rounded-[2rem] overflow-hidden border border-slate-100 shadow-sm hover:shadow-[0_20px_50px_rgba(16,185,129,0.15)] transition-all duration-500 hover:-translate-y-3"
                        >
                            <div className="aspect-[1/1] relative overflow-hidden bg-slate-50">
                                {product.images && product.images.length > 0 ? (
                                    <img
                                        src={getFullImageUrl(product.images[0])}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <svg className="w-16 h-16 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    </div>
                                )}

                                <div className="absolute top-4 left-4 bg-white/70 backdrop-blur-md border border-white/40 px-3 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-700 shadow-sm">
                                    {product.category?.name || 'Général'}
                                </div>
                            </div>

                            <div className="p-6 relative">
                                <div className="absolute -top-8 right-6 bg-emerald-600 text-white px-5 py-2.5 rounded-2xl shadow-xl shadow-emerald-500/40 flex flex-col items-center justify-center transform group-hover:scale-110 transition-transform duration-500">
                                    <span className="text-xl font-black leading-none">{product.pricePerUnit}</span>
                                    <span className="text-[10px] font-bold uppercase opacity-80">MAD/carton</span>
                                </div>

                                <h3 className="font-black text-slate-900 text-xl leading-tight mb-4 group-hover:text-emerald-700 transition-colors line-clamp-1">{product.name}</h3>

                                <div className="space-y-2 mb-6">
                                    <div className="flex justify-between text-[10px] font-black uppercase tracking-tighter">
                                        <span className={product.stock > 10 ? "text-slate-400" : "text-rose-500 animate-pulse"}>
                                            {product.stock > 10 ? "Stock disponible" : "Stock limité !"}
                                        </span>
                                        <span className="text-slate-900">{product.stock} cartons</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${product.stock > 10 ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                            style={{ width: `${Math.min((product.stock / 100) * 100, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-[11px] font-black uppercase text-slate-400">
                                    <div className="flex items-center gap-1">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                        Min. 1 carton
                                    </div>
                                    {product.piecesPerCarton > 1 && (
                                        <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg">
                                            📦 {product.piecesPerCarton} pièces
                                        </div>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {filteredProducts.length === 0 && (
                    <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                        <div className="text-6xl mb-6">🌱</div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Aucun produit dans cette catégorie</h3>
                        <p className="text-slate-500">Essayez une autre catégorie ou revenez plus tard.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

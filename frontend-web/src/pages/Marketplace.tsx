import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { getFullImageUrl } from '../utils/image';
import { LayoutGrid, Droplets, Pipette as Pipe, Sprout, Box, Wheat, FlaskConical, Search, SlidersHorizontal, ArrowRight, Sparkles } from 'lucide-react';

interface Product {
    id: number;
    name: string;
    description: string;
    pricePerUnit: number;
    unit: string;
    stock: number;
    piecesPerCarton: number;
    minQuantity: number;
    images: string[];
    shop: { id: number; name: string; logoUrl: string | null; };
    category: { id: number; name: string; };
}

interface Category { id: number; name: string; }

const CategoryIcon = ({ name, active }: { name: string; active: boolean }) => {
    const iconProps = {
        size: active ? 32 : 28,
        className: `transition-all duration-700 ${active ? 'text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'text-slate-400 group-hover:text-emerald-400 group-hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]'}`
    };
    const n = name.toLowerCase();
    if (n.includes('fruit') || n.includes('légum')) return <Sprout {...iconProps} />;
    if (n.includes('céréal') || n.includes('grain')) return <Wheat {...iconProps} />;
    if (n.includes('engrais') || n.includes('chimi')) return <FlaskConical {...iconProps} />;
    if (n.includes('goutte')) return <Droplets {...iconProps} />;
    if (n.includes('tuyau')) return <Pipe {...iconProps} />;
    return <Box {...iconProps} />;
};

export default function Marketplace() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();

    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
    const [debouncedSearch, setDebouncedSearch] = useState(searchTerm);
    const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('categoryId') || '');
    const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
    const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
    const [piecesPerCarton, setPiecesPerCarton] = useState(searchParams.get('piecesPerCarton') || '');
    const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => { fetchCategories(); }, []);
    useEffect(() => { const timer = setTimeout(() => setDebouncedSearch(searchTerm), 400); return () => clearTimeout(timer); }, [searchTerm]);
    useEffect(() => { fetchProducts(); updateUrl(); }, [selectedCategory, minPrice, maxPrice, piecesPerCarton, sort, debouncedSearch]);

    const updateUrl = () => {
        const params: any = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (selectedCategory) params.categoryId = selectedCategory;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (piecesPerCarton) params.piecesPerCarton = piecesPerCarton;
        if (sort) params.sort = sort;
        setSearchParams(params);
    };

    const fetchCategories = async () => {
        try { const res = await api.get('/categories'); setCategories(res.data); }
        catch (err) { console.error('Failed to fetch categories'); }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const params = { search: debouncedSearch, categoryId: selectedCategory, minPrice, maxPrice, piecesPerCarton, sort };
            const res = await api.get('/products', { params });
            setProducts(Array.isArray(res.data) ? res.data : []);
        } catch (err: any) { console.error('Failed to fetch products', err); }
        finally { setLoading(false); }
    };

    const clearFilters = () => {
        setSearchTerm(''); setSelectedCategory(''); setMinPrice(''); setMaxPrice(''); setPiecesPerCarton(''); setSort('newest');
    };

    const activeCategoryName = categories.find(c => c.id.toString() === selectedCategory)?.name;

    return (
        <div className="min-h-screen bg-slate-50 font-inter selection:bg-emerald-500/30 selection:text-emerald-900 pb-24 overflow-hidden">

            {/* Ambient Background Glows */}
            <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-400/20 rounded-full blur-[150px] opacity-70 pointer-events-none mix-blend-multiply transition-transform duration-[10s] animate-pulse"></div>
            <div className="fixed top-[20%] right-[-10%] w-[40%] h-[40%] bg-teal-400/20 rounded-full blur-[150px] opacity-60 pointer-events-none mix-blend-multiply delay-1000"></div>

            {/* Premium Hero Section */}
            <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto z-10">
                <div className="text-center max-w-4xl mx-auto space-y-8 animate-fade-in-up">
                    <div className="inline-flex items-center gap-3 bg-white/60 backdrop-blur-xl border border-white/80 shadow-lg shadow-emerald-900/5 px-5 py-2 rounded-full">
                        <Sparkles className="w-5 h-5 text-emerald-500" />
                        <span className="text-xs font-black uppercase tracking-[0.2em] bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Marché de gros direct</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight leading-[1.1]">
                        Découvrez les meilleurs <span className="relative inline-block"><span className="relative z-10 text-white px-4">produits</span><div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-500 transform -skew-x-12 rounded-2xl z-0 shadow-xl shadow-emerald-500/20"></div></span> agricoles.
                    </h1>
                    <p className="text-lg md:text-xl text-slate-500 font-medium max-w-2xl mx-auto">
                        Des milliers de produits en gros, directement du producteur à votre projet, à des prix compétitifs et de haute qualité.
                    </p>

                    {/* Elite Search Bar */}
                    <div className="relative max-w-3xl mx-auto mt-12 group">
                        <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-[2.5rem] blur opacity-25 group-focus-within:opacity-60 transition duration-1000 group-hover:opacity-40"></div>
                        <div className="relative flex items-center bg-white/90 backdrop-blur-xl p-2.5 rounded-[2rem] border border-white/50 shadow-2xl shadow-slate-200/50">
                            <Search className="w-7 h-7 text-slate-400 ml-4 group-focus-within:text-emerald-500 transition-colors" />
                            <input
                                type="text"
                                className="flex-1 bg-transparent px-4 py-4 text-xl font-bold text-slate-800 placeholder:text-slate-400 outline-none w-full"
                                placeholder="Rechercher pommes, pommes de terre, engrais..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="bg-slate-900 hover:bg-emerald-600 text-white px-8 py-4 rounded-full font-black text-sm uppercase tracking-wider transition-all shadow-lg hover:shadow-emerald-500/30 active:scale-95 flex items-center gap-2">
                                Rechercher
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Elite Category Selector */}
            <div className="max-w-7xl mx-auto px-6 mb-16 relative z-10 animate-fade-in-up delay-200">
                <div className="flex justify-between items-end mb-6">
                    <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">Parcourir par catégorie</h2>
                    <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 text-emerald-600 font-bold bg-emerald-50 px-4 py-2 rounded-xl">
                        <SlidersHorizontal size={18} /> Filtres
                    </button>
                </div>

                <div className="flex overflow-x-auto gap-4 pb-6 -mx-6 px-6 no-scrollbar snap-x">
                    <button
                        onClick={() => setSelectedCategory('')}
                        className={`snap-center shrink-0 flex flex-col items-center justify-center p-6 rounded-[2rem] w-32 h-32 transition-all duration-500 border-2 ${!selectedCategory ? 'bg-gradient-to-br from-emerald-500 to-teal-600 border-transparent shadow-xl shadow-emerald-500/30 text-white transform -translate-y-2' : 'bg-white/80 backdrop-blur border-white hover:border-emerald-200 hover:bg-emerald-50/50 text-slate-500 hover:-translate-y-1'}`}
                    >
                        <LayoutGrid size={!selectedCategory ? 32 : 28} className={`mb-3 transition-transform ${!selectedCategory ? 'scale-110' : 'group-hover:scale-110'}`} />
                        <span className="text-[11px] font-black uppercase tracking-widest text-center mt-auto">Tout</span>
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id.toString())}
                            className={`group snap-center shrink-0 flex flex-col items-center justify-center p-6 rounded-[2rem] w-32 h-32 transition-all duration-500 border-2 ${selectedCategory === cat.id.toString() ? 'bg-gradient-to-br from-emerald-500 to-teal-600 border-transparent shadow-xl shadow-emerald-500/30 text-white transform -translate-y-2' : 'bg-white/80 backdrop-blur border-white hover:border-emerald-200 hover:bg-emerald-50/50 text-slate-500 hover:-translate-y-1 shadow-sm'}`}
                        >
                            <CategoryIcon name={cat.name} active={selectedCategory === cat.id.toString()} />
                            <span className="text-[11px] font-black uppercase tracking-widest text-center mt-auto line-clamp-2">{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 relative z-10 animate-fade-in-up delay-300">

                {/* Advanced Sidebar Filters */}
                <aside className={`lg:block ${showFilters ? 'block' : 'hidden'} sticky top-24 h-max`}>
                    <div className="bg-white/70 backdrop-blur-2xl border border-white/80 rounded-[2.5rem] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] space-y-10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-400"></div>

                        {/* Sort Options */}
                        <div>
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5 flex items-center gap-2">
                                <SlidersHorizontal size={16} className="text-emerald-500" /> Tri
                            </h3>
                            <div className="space-y-2">
                                {[
                                    { id: 'newest', label: 'Produits les plus récents' },
                                    { id: 'price_asc', label: 'Moins cher d\'abord' },
                                    { id: 'price_desc', label: 'Plus cher d\'abord' }
                                ].map(option => (
                                    <button
                                        key={option.id}
                                        onClick={() => setSort(option.id)}
                                        className={`w-full text-right px-5 py-3.5 rounded-2xl text-sm font-bold transition-all flex justify-between items-center group ${sort === option.id ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 shadow-sm' : 'text-slate-500 hover:bg-slate-50 border border-transparent hover:border-slate-100'}`}
                                    >
                                        {option.label}
                                        {sort === option.id && <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Price Filter */}
                        <div className="pt-6 border-t border-slate-100">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Prix (MAD/carton)</h3>
                            <div className="flex gap-3">
                                <input
                                    type="number"
                                    placeholder="De"
                                    className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 placeholder:text-slate-400 transition-all outline-none"
                                    value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                                />
                                <input
                                    type="number"
                                    placeholder="À"
                                    className="w-full bg-slate-50/50 border border-slate-200 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 placeholder:text-slate-400 transition-all outline-none"
                                    value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Pieces Filter */}
                        <div className="pt-6 border-t border-slate-100">
                            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Pièces par carton</h3>
                            <div className="relative group">
                                <input
                                    type="number"
                                    placeholder="Nombre de pièces"
                                    className="w-full bg-slate-50/50 border border-slate-200 group-hover:border-emerald-300 focus:border-emerald-500 rounded-xl px-4 py-3 pr-10 text-sm font-bold text-slate-800 transition-all outline-none"
                                    value={piecesPerCarton} onChange={(e) => setPiecesPerCarton(e.target.value)}
                                />
                                <Box className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                            </div>
                        </div>

                        <button
                            onClick={clearFilters}
                            className="w-full py-4 text-xs font-black uppercase tracking-widest text-rose-500 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors border border-rose-100 mt-4"
                        >
                            Effacer les filtres
                        </button>
                    </div>
                </aside>

                {/* Product Grid Area */}
                <div>
                    {/* Active Filters Display */}
                    <div className="flex flex-wrap gap-2 mb-8 min-h-[32px]">
                        {selectedCategory && (
                            <div className="bg-emerald-100/50 text-emerald-800 px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border border-emerald-200 backdrop-blur-sm">
                                Catégorie: {activeCategoryName}
                                <button onClick={() => setSelectedCategory('')} className="hover:text-emerald-900 bg-emerald-200/50 p-0.5 rounded-full"><X size={12} /></button>
                            </div>
                        )}
                        {(minPrice || maxPrice) && (
                            <div className="bg-blue-100/50 text-blue-800 px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border border-blue-200 backdrop-blur-sm">
                                Prix: {minPrice || '0'} - {maxPrice || '∞'} MAD
                                <button onClick={() => { setMinPrice(''); setMaxPrice(''); }} className="hover:text-blue-900 bg-blue-200/50 p-0.5 rounded-full"><X size={12} /></button>
                            </div>
                        )}
                        {searchTerm && (
                            <div className="bg-slate-800 text-white px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 shadow-sm">
                                Recherche: "{searchTerm}"
                                <button onClick={() => setSearchTerm('')} className="hover:text-slate-300 bg-slate-700 p-0.5 rounded-full"><X size={12} /></button>
                            </div>
                        )}
                        <div className="ml-auto text-xs font-bold text-slate-400 bg-white/50 px-3 py-1.5 rounded-lg border border-slate-200">
                            {products.length} produits disponibles
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && products.length === 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="bg-white/60 rounded-[2rem] p-4 border border-white shadow-sm animate-pulse">
                                    <div className="aspect-[4/3] bg-slate-200/50 rounded-2xl mb-4"></div>
                                    <div className="space-y-3 px-2">
                                        <div className="h-5 bg-slate-200/50 rounded-md w-3/4"></div>
                                        <div className="h-4 bg-slate-200/50 rounded-md w-1/2"></div>
                                        <div className="h-10 bg-slate-200/50 rounded-xl w-full mt-4"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-32 bg-white/50 backdrop-blur-xl border border-white/80 rounded-[3rem] shadow-sm text-center px-4">
                            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
                                <Search className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-800 mb-2">Aucun produit</h3>
                            <p className="text-slate-500 font-medium mb-8 max-w-sm">Nous n'avons trouvé aucun produit correspondant à votre recherche et vos filtres.</p>
                            <button onClick={clearFilters} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center gap-2">
                                Effacer les filtres <ArrowRight size={18} />
                            </button>
                        </div>
                    ) : (
                        /* Premium Product UI Grid */
                        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                            {products.map(product => {
                                const stockTension = product.stock <= 10;
                                return (
                                    <div key={product.id} className="group flex flex-col bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgba(16,185,129,0.12)] hover:border-emerald-200/50 transition-all duration-500 rounded-[2rem] overflow-hidden hover:-translate-y-1.5 relative">
                                        <Link to={`/products/${product.id}`} className="absolute inset-0 z-20" aria-label={`View ${product.name}`}></Link>

                                        {/* Exquisite Image Frame */}
                                        <div className="p-3 pb-0 relative">
                                            <div className="aspect-[4/3] bg-slate-100 rounded-2xl overflow-hidden relative shadow-inner">
                                                {product.images?.[0] ? (
                                                    <img src={getFullImageUrl(product.images[0])} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-slate-50"><Box className="w-12 h-12 text-slate-200" /></div>
                                                )}

                                                {/* Dynamic Price Badge */}
                                                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/50 shadow-lg flex flex-col items-center">
                                                    <span className="text-lg font-black text-slate-900 leading-none">{product.pricePerUnit}</span>
                                                    <span className="text-[9px] font-black text-emerald-600 uppercase">DH/carton</span>
                                                </div>

                                                {/* Stock Status Badge */}
                                                {stockTension && (
                                                    <div className="absolute top-4 right-4 bg-rose-500/95 backdrop-blur-md text-white px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-lg animate-pulse">
                                                        Stock limité
                                                    </div>
                                                )}

                                                <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
                                                <div className="absolute bottom-3 right-4 text-white font-bold text-xs flex items-center gap-1.5 drop-shadow-md">
                                                    {product.category?.name} <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Delicate Info Section */}
                                        <div className="p-6 flex flex-col flex-1 relative z-10">
                                            <Link to={`/shop/${product.shop?.id}`} className="inline-flex items-center gap-2 w-max mb-3 group/shop relative z-30" onClick={(e) => e.stopPropagation()}>
                                                <div className="w-6 h-6 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                                                    {product.shop?.logoUrl ? <img src={getFullImageUrl(product.shop.logoUrl)} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-emerald-100 flex items-center justify-center text-[10px] font-bold text-emerald-700">{product.shop?.name?.[0]}</div>}
                                                </div>
                                                <span className="text-[11px] font-black uppercase tracking-widest text-slate-500 group-hover/shop:text-emerald-600 transition-colors">{product.shop?.name}</span>
                                            </Link>

                                            <h3 className="text-xl font-black text-slate-800 leading-tight mb-4 group-hover:text-emerald-700 transition-colors line-clamp-2">
                                                {product.name}
                                            </h3>

                                            <div className="mt-auto space-y-4">
                                                {/* Beautiful Data Pills */}
                                                <div className="flex gap-2">
                                                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 flex-1 flex flex-col justify-center">
                                                        <span className="text-[9px] font-black text-emerald-600 uppercase mb-0.5">Qté min.</span>
                                                        <span className="text-sm font-black text-slate-800">{product.minQuantity} <span className="text-[10px] text-slate-500 font-medium">carton</span></span>
                                                    </div>
                                                    <div className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2 flex-1 flex flex-col justify-center">
                                                        <span className="text-[9px] font-black text-blue-600 uppercase mb-0.5">Par carton</span>
                                                        <span className="text-sm font-black text-slate-800">{product.piecesPerCarton} <span className="text-[10px] text-slate-500 font-medium">pièces</span></span>
                                                    </div>
                                                </div>

                                                {/* Micro-Interaction Progress Bar */}
                                                <div className="pt-2">
                                                    <div className="flex justify-between items-center mb-1.5">
                                                        <span className="text-[10px] font-bold text-slate-500">Stock restant</span>
                                                        <span className={`text-[10px] font-black ${stockTension ? 'text-rose-600' : 'text-emerald-600'}`}>{product.stock} cartons</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                        <div className={`h-full rounded-full transition-all duration-1000 ${stockTension ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${Math.min((product.stock / 100) * 100, 100)}%` }}></div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

// X Icon for tags
const X = ({ size }: { size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { getFullImageUrl } from '../utils/image';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface Product {
    id: number;
    shopId: number;
    name: string;
    description: string;
    pricePerUnit: number;
    unit: string;
    stock: number;
    piecesPerCarton: number;
    minQuantity: number;
    images: string[];
    shop: {
        id: number;
        name: string;
        description: string;
        logoUrl: string | null;
        owner: { id: number; email: string };
    };
    category: { name: string };
    reviews: Review[];
}

interface Review {
    id: number;
    rating: number;
    comment: string;
    user: { email: string };
    createdAt: string;
}

export default function ProductDetails() {
    const { id } = useParams();
    const [product, setProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const { addToCart } = useCart();
    const { isAuthenticated, user } = useAuth();

    // Review form state
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [initializingChat, setInitializingChat] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (id) fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            // Fetch product first
            const res = await api.get(`/products/${id}`);
            const productData = res.data;

            setProduct(productData);
            setQuantity(productData.minQuantity || 1);

            // Then try to fetch reviews, don't block if fails
            try {
                const reviewsRes = await api.get(`/reviews?productId=${id}`);
                setProduct(prev => prev ? { ...prev, reviews: reviewsRes.data } : prev);
            } catch (reviewErr) {
                console.warn('Failed to fetch reviews', reviewErr);
                setProduct(prev => prev ? { ...prev, reviews: [] } : prev);
            }

        } catch (err) {
            console.error('Failed to fetch product', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;

        if (quantity > product.stock) {
            alert(`Désolé, le stock est insuffisant. La quantité maximale disponible est : ${product.stock} ${product.unit}`);
            return;
        }

        addToCart({
            productId: product.id,
            shopId: product.shopId,
            name: product.name,
            price: product.pricePerUnit,
            quantity: quantity,
            unit: product.unit,
            image: product.images?.[0]
        });
        alert('Ajouté au panier !');
    };

    const handleContactSeller = async () => {
        if (!product || !isAuthenticated) return;
        setInitializingChat(true);
        try {
            await api.post('/messages', {
                receiverId: product.shop.owner.id,
                content: `Bonjour, je souhaite me renseigner sur ce produit : ${product.name}`,
                productId: product.id
            });
            navigate(`/chat?userId=${product.shop.owner.id}&productId=${product.id}`);
        } catch (err) {
            console.error('Failed to init chat', err);
            navigate(`/chat?userId=${product.shop.owner.id}&productId=${product.id}`);
        } finally {
            setInitializingChat(false);
        }
    };

    const submitReview = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmittingReview(true);
        try {
            await api.post('/reviews', {
                productId: Number(product?.id),
                rating,
                comment
            });
            fetchProduct(); // Refresh reviews
            setComment('');
        } catch (err) {
            alert('Failed to submit review');
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) return <div className="p-12 text-center text-slate-500">Chargement...</div>;
    if (!product) return <div className="p-12 text-center text-slate-500">Produit introuvable</div>;

    const isOutOfStock = product.stock <= 0;

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-6">
            <div className="max-w-7xl mx-auto">
                {/* Breadcrumbs */}
                <div className="mb-8 text-sm text-slate-500 flex items-center gap-2">
                    <Link to="/" className="hover:text-emerald-600">Marketplace</Link>
                    <span>/</span>
                    <span className="text-slate-900 font-medium">{product.name}</span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                    {/* Image Gallery */}
                    <div className="space-y-4">
                        <div className="aspect-square bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100">
                            {product.images?.[0] ? (
                                <img src={getFullImageUrl(product.images[0])} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-300">
                                    <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div>
                        <div className="mb-2">
                            <span className="badge badge-info mb-4">{product.category.name}</span>
                            <h1 className="text-4xl font-black text-slate-900 mb-4">{product.name}</h1>
                            <div className="flex items-center gap-4 text-sm text-slate-500 mb-6">
                                <span className="flex items-center gap-1 text-amber-500 font-bold">
                                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                    4.8 (24 avis)
                                </span>
                                <span>•</span>
                                <span>
                                    Stock: {product.stock} {product.unit}
                                    {product.piecesPerCarton > 1 && (
                                        <span className="text-emerald-600 font-bold ml-1">
                                            (≈ {Math.floor(product.stock / product.piecesPerCarton)} carton(s))
                                        </span>
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="card p-6 bg-slate-50 border-none mb-8">
                            <div className="flex items-end gap-2 mb-2">
                                <span className="text-4xl font-black text-slate-900">{product.pricePerUnit} DH</span>
                                <span className="text-lg text-slate-500 font-medium mb-1">/ {product.unit}</span>
                            </div>
                            {product.piecesPerCarton > 1 && (
                                <div className="text-sm font-bold text-emerald-600 mb-4 bg-emerald-50 py-1.5 px-3 rounded-lg inline-block border border-emerald-100">
                                    📦 Carton de {product.piecesPerCarton} pièces
                                </div>
                            )}

                            <div className="flex items-center gap-4 mb-6">
                                <div className={`flex items-center bg-white rounded-xl border border-slate-200 ${isOutOfStock ? 'opacity-50 pointer-events-none' : ''}`}>
                                    <button
                                        onClick={() => setQuantity(Math.max(product.minQuantity, quantity - 1))}
                                        className="px-4 py-2 hover:bg-slate-50 text-slate-600"
                                        disabled={isOutOfStock || quantity <= product.minQuantity}
                                    >-</button>
                                    <input
                                        type="number"
                                        className="w-20 text-center border-none focus:ring-0 font-bold"
                                        value={quantity}
                                        onChange={(e) => {
                                            const val = parseInt(e.target.value) || 0;
                                            setQuantity(Math.min(product.stock, Math.max(product.minQuantity, val)));
                                        }}
                                        min={product.minQuantity}
                                        max={product.stock}
                                        disabled={isOutOfStock}
                                    />
                                    <button
                                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                        className="px-4 py-2 hover:bg-slate-50 text-slate-600"
                                        disabled={isOutOfStock || quantity >= product.stock}
                                    >+</button>
                                </div>
                                <div className="text-sm text-slate-500">
                                    {isOutOfStock ? (
                                        <span className="text-rose-600 font-bold uppercase">Rupture de stock</span>
                                    ) : (
                                        <span>Min. {product.minQuantity} / Max. {product.stock} {product.unit}</span>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-4">
                                {user?.role === 'SELLER' ? (
                                    <div className="flex-1 bg-amber-50 border border-amber-200 p-4 rounded-xl text-amber-700 text-center font-bold">
                                        Les vendeurs ne peuvent pas acheter de produits.
                                    </div>
                                ) : (
                                    <button
                                        onClick={handleAddToCart}
                                        className="btn-primary flex-1 py-4 text-lg"
                                        disabled={isOutOfStock}
                                    >
                                        {isOutOfStock ? 'Épuisé' : 'Ajouter au panier'}
                                    </button>
                                )}
                                <button className="btn-secondary px-6">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                                </button>
                            </div>
                        </div>

                        <div className="prose prose-slate max-w-none mb-12">
                            <h3 className="text-xl font-bold text-slate-900 mb-4">Description</h3>
                            <p className="text-slate-600 leading-relaxed">{product.description}</p>
                        </div>

                        {/* Seller Card */}
                        <div className="card p-6 flex items-center gap-6">
                            <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-2xl">
                                {product.shop.name[0]}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900 text-lg">{product.shop.name}</h4>
                                <p className="text-slate-500 text-sm mb-2">Membre depuis 2024</p>
                                <div className="flex items-baseline gap-2 mb-6">
                                    <span className="text-4xl font-black text-slate-900">{product.pricePerUnit} DH</span>
                                    <span className="text-lg text-slate-400 font-bold uppercase">/ carton</span>
                                </div>

                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-emerald-600">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Disponible</p>
                                            <p className="font-bold">{product.stock} carton(s) en stock</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 text-slate-600">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-emerald-600">
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">Quantité minimale</p>
                                            <p className="font-bold">{product.minQuantity} cartons</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <Link to={`/shop/${product.shop.id}`} className="text-emerald-600 font-bold text-sm hover:underline">
                                        Profil
                                    </Link>
                                    <span className="text-slate-300">|</span>
                                    {isAuthenticated ? (
                                        <button onClick={handleContactSeller} disabled={initializingChat} className="text-blue-600 font-bold text-sm hover:underline flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                                            {initializingChat ? 'Envoi...' : 'Contacter le vendeur'}
                                        </button>
                                    ) : (
                                        <Link to="/login" className="text-slate-400 font-bold text-sm hover:text-emerald-600 flex items-center gap-1">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                            Connectez-vous pour contacter
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="max-w-3xl">
                    <h2 className="text-2xl font-bold text-slate-900 mb-8">Avis des clients</h2>

                    {isAuthenticated ? (
                        <form onSubmit={submitReview} className="card p-6 mb-8 bg-slate-50">
                            <h3 className="font-bold text-slate-900 mb-4">Laisser un avis</h3>
                            <div className="mb-4">
                                <label className="label">Note</label>
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRating(star)}
                                            className={`text-2xl ${star <= rating ? 'text-amber-400' : 'text-slate-300'}`}
                                        >★</button>
                                    ))}
                                </div>
                            </div>
                            <div className="mb-4">
                                <label className="label">Commentaire</label>
                                <textarea
                                    className="input min-h-[100px]"
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    placeholder="Partagez votre expérience..."
                                    required
                                />
                            </div>
                            <button disabled={submittingReview} className="btn-primary">
                                {submittingReview ? 'Envoi...' : 'Envoyer l\'avis'}
                            </button>
                        </form>
                    ) : (
                        <div className="card p-6 mb-12 bg-slate-50 border-dashed border-2 flex flex-col items-center text-center">
                            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            </div>
                            <h3 className="font-bold text-slate-900 mb-1">Partagez votre expérience</h3>
                            <p className="text-sm text-slate-500 mb-4">Vous devez être connecté pour laisser un avis sur ce produit.</p>
                            <Link to="/login" className="btn-secondary py-2 px-6">Se connecter ou S'inscrire</Link>
                        </div>
                    )}

                    <div className="space-y-6">
                        {product.reviews && product.reviews.length > 0 ? product.reviews.map(review => (
                            <div key={review.id} className="border-b border-slate-200 pb-6">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="font-bold text-slate-900">{review.user.email.split('@')[0]}</div>
                                    <div className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString()}</div>
                                </div>
                                <div className="flex text-amber-400 text-sm mb-2">
                                    {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                </div>
                                <p className="text-slate-600">{review.comment}</p>
                            </div>
                        )) : (
                            <p className="text-slate-500 italic">Aucun avis pour le moment.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

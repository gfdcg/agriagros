import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getFullImageUrl } from '../utils/image';
import api from '../services/api';

export default function Cart() {
    const { items, removeFromCart, clearCart, total } = useCart();
    const { user } = useAuth();
    const [isOrdered, setIsOrdered] = useState(false);
    const [isOrdering, setIsOrdering] = useState(false);
    const [lastOrderDetails, setLastOrderDetails] = useState<{ id: number; shopName: string; total: number }[]>([]);

    const handleCheckout = async () => {
        setIsOrdering(true);
        try {
            const shops = [...new Set(items.map(item => item.shopId))];
            const orderedShops = [];

            for (const shopId of shops) {
                const shopItems = items.filter(item => item.shopId === shopId);

                const orderRes = await api.post('/orders', {
                    shopId,
                    items: shopItems.map(item => ({
                        productId: item.productId,
                        quantity: item.quantity
                    }))
                });
                const orderId = orderRes.data.id;

                let shopName = 'Boutique';
                try {
                    const shopRes = await api.get(`/shops/${shopId}`);
                    const ownerId = shopRes.data.ownerId;
                    shopName = shopRes.data.name;

                    if (ownerId) {
                        await api.post('/messages', {
                            receiverId: ownerId,
                            content: `Bonjour, j'ai passé une nouvelle commande. Numéro de commande : #${orderId}`,
                            productId: shopItems[0]?.productId
                        });
                    }
                } catch (msgErr) {
                    console.error('Failed to get shop details or send message', msgErr);
                }

                orderedShops.push({
                    id: orderId,
                    shopName,
                    total: shopItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
                });
            }

            setLastOrderDetails(orderedShops);
            clearCart();
            setIsOrdered(true);
        } catch (err: any) {
            console.error('Checkout failed', err);
            const errorMsg = err.response?.data?.message || 'Erreur lors de la commande. Veuillez réessayer.';
            alert(errorMsg);
        } finally {
            setIsOrdering(false);
        }
    };

    if (isOrdered) {
        return (
            <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
                <div className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mb-8 shadow-xl shadow-emerald-500/20">
                    <svg className="w-16 h-16 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-4xl font-black text-slate-900 mb-4">Commande envoyée avec succès !</h2>
                <div className="max-w-md bg-white p-6 rounded-3xl border border-slate-100 shadow-sm mb-10">
                    <p className="text-xl text-slate-600 font-bold leading-relaxed">
                        Votre commande a été envoyée au vendeur. Veuillez attendre sa confirmation.
                    </p>
                    {lastOrderDetails.map(order => (
                        <div key={order.id} className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-700">
                            <p className="font-bold">{order.shopName}</p>
                            <p>Commande <span className="font-black">#{order.id}</span> — <span className="text-emerald-600 font-black">{order.total.toFixed(2)} MAD</span></p>
                        </div>
                    ))}
                </div>
                <div className="flex gap-4 w-full max-w-sm">
                    <Link to="/orders" className="flex-1 btn-secondary py-4">
                        Mes achats
                    </Link>
                    <Link to="/" className="flex-1 btn-ghost py-4 border border-slate-200">
                        Retour au marché
                    </Link>
                </div>
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                    <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Votre panier est vide</h2>
                <p className="text-slate-500 mb-8">Vous n'avez encore rien ajouté à votre panier.</p>
                <Link to="/" className="btn-primary">
                    Commencer mes achats
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-12 px-6">
            <h1 className="text-3xl font-black text-slate-900 mb-8">Mon panier</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="md:col-span-2 space-y-4">
                    {items.map(item => (
                        <div key={item.productId} className="card p-4 flex gap-4 items-center">
                            <div className="w-20 h-20 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                {item.image ? (
                                    <img src={getFullImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <h3 className="font-bold text-slate-900">{item.name}</h3>
                                <p className="text-sm text-slate-500">
                                    {item.quantity} carton(s) × {item.price} MAD
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-slate-900">{(item.price * item.quantity).toFixed(2)} MAD</p>
                                <button
                                    onClick={() => removeFromCart(item.productId)}
                                    className="text-xs text-rose-500 font-bold hover:underline mt-1"
                                >
                                    Supprimer
                                </button>
                            </div>
                        </div>
                    ))}

                    <button onClick={clearCart} className="text-sm text-slate-400 hover:text-slate-600 font-bold">
                        Vider le panier
                    </button>
                </div>

                <div className="md:col-span-1">
                    <div className="card p-6 sticky top-24">
                        <h3 className="font-bold text-lg text-slate-900 mb-4">Récapitulatif</h3>
                        <div className="space-y-2 mb-6 border-b border-slate-100 pb-6">
                            <div className="flex justify-between text-slate-500">
                                <span>Sous-total</span>
                                <span>{total.toFixed(2)} MAD</span>
                            </div>
                            <div className="flex justify-between text-slate-500">
                                <span>TVA (20%)</span>
                                <span>{(total * 0.2).toFixed(2)} MAD</span>
                            </div>
                        </div>
                        <div className="flex justify-between text-xl font-black text-slate-900 mb-6">
                            <span>Total TTC</span>
                            <span>{(total * 1.2).toFixed(2)} MAD</span>
                        </div>

                        <button
                            className={`btn-primary w-full py-4 text-lg ${isOrdering ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={handleCheckout}
                            disabled={isOrdering}
                        >
                            {isOrdering ? 'Commande en cours...' : 'Passer la commande'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

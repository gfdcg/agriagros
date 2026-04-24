import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Package, User as UserIcon, Calendar, ChevronRight, MessageSquare, Info, Filter, CheckCircle2, Clock, Truck, XCircle, AlertCircle } from 'lucide-react';

interface OrderItem {
    id: number;
    product: {
        id: number;
        name: string;
        pricePerUnit: number;
        unit: string;
        images: string; // LongText in SQL, usually JSON string
    };
    quantity: number;
    priceAtPurchase: number;
}

interface Order {
    id: number;
    buyer: {
        id: number;
        email: string;
        name: string | null;
        phone: string | null;
    };
    shop: {
        id: number;
        name: string;
        whatsappNumber?: string;
    };
    items: OrderItem[];
    totalPrice: number;
    status: string;
    createdAt: string;
}

export default function Orders() {
    const { user: currentUser } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [showInfoModal, setShowInfoModal] = useState(false);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const response = await api.get('/orders');
            setOrders(response.data);
        } catch (err) {
            console.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (orderId: number, status: string) => {
        try {
            await api.patch(`/orders/${orderId}/status`, { status });
            fetchOrders();
        } catch (err) {
            console.error('Failed to update status');
        }
    };

    const getStatusInfo = (status: string) => {
        const configs: Record<string, { label: string, color: string, icon: any }> = {
            PENDING: { label: 'En attente', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Clock },
            CONFIRMED: { label: 'Confirmé', color: 'bg-blue-100 text-blue-700 border-blue-200', icon: CheckCircle2 },
            SHIPPED: { label: 'Expédié', color: 'bg-indigo-100 text-indigo-700 border-indigo-200', icon: Truck },
            DELIVERED: { label: 'Livré', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
            CANCELLED: { label: 'Annulé', color: 'bg-rose-100 text-rose-700 border-rose-200', icon: XCircle },
        };
        return configs[status] || { label: status, color: 'bg-slate-100 text-slate-700 border-slate-200', icon: Info };
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-6 py-12">
                <div className="h-10 w-48 bg-slate-200 rounded-lg animate-pulse mb-8"></div>
                <div className="grid grid-cols-1 gap-6">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-white border border-slate-100 rounded-3xl animate-pulse"></div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20">
            <div className="max-w-7xl mx-auto px-6 py-12">
                {/* Header Section */}
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h1 className="text-5xl font-black text-slate-900 mb-4 tracking-tight">
                            {currentUser?.role === 'SELLER' ? 'Historique des ventes' : 'Historique des achats'}
                        </h1>
                        <p className="text-xl text-slate-500 font-medium">Suivez et gérez vos commandes ici</p>
                    </div>
                    <div className="flex gap-3">
                        <button className="bg-white border border-slate-200 p-4 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white border border-slate-100 border-dashed rounded-[3rem] p-20 text-center shadow-sm">
                        <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center mx-auto mb-8">
                            <Package size={40} className="text-slate-300" />
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 mb-2">Aucune commande</h3>
                        <p className="text-slate-500 font-medium max-w-sm mx-auto mb-10">Les commandes apparaîtront ici dès que les clients passeront commande. Commencez par ajouter vos produits !</p>
                        <Link to="/profile/products" className="btn-primary px-10 py-4">Ajouter un produit</Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8">
                        {orders.map((order) => {
                            const status = getStatusInfo(order.status);
                            const StatusIcon = status.icon;
                            const isSellerView = currentUser?.role === 'SELLER';

                            return (
                                <div key={order.id} className="group relative bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500 overflow-hidden">
                                    <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-100 group-hover:bg-emerald-500 transition-colors"></div>

                                    <div className="p-8">
                                        {/* Order Top Bar */}
                                        <div className="flex flex-wrap items-center justify-between gap-6 mb-8 pb-6 border-b border-slate-50">
                                            <div className="flex items-center gap-6">
                                                <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-lg shadow-slate-900/20">
                                                    <span className="text-[10px] block font-black uppercase tracking-widest opacity-60 mb-1">N°</span>
                                                    <span className="text-xl font-mono font-bold">#{order.id}</span>
                                                </div>
                                                <div className="hidden sm:block w-px h-10 bg-slate-100"></div>
                                                <div>
                                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Date</span>
                                                    <div className="flex items-center gap-2 font-bold text-slate-900">
                                                        <Calendar size={16} className="text-slate-400" />
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className="hidden sm:block w-px h-10 bg-slate-100"></div>
                                                <div>
                                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Statut</span>
                                                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-black border ${status.color}`}>
                                                        <StatusIcon size={14} />
                                                        {status.label}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <div className="text-right">
                                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Total</span>
                                                    <span className="text-2xl font-black text-emerald-600">{(order.totalPrice ?? 0).toFixed(2)} <span className="text-sm">DH</span></span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Order Items */}
                                        <div className="space-y-4 mb-8">
                                            {order.items.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-50 hover:border-slate-100 transition-colors">
                                                    <div className="flex items-center gap-5">
                                                        <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center border border-slate-100 text-slate-300 overflow-hidden">
                                                            <Package size={24} />
                                                        </div>
                                                        <div>
                                                            <div className="font-black text-slate-900 text-lg">{item.product.name}</div>
                                                            <div className="text-sm font-bold text-slate-500">
                                                                {item.quantity} <span className="text-xs">{item.product.unit}</span> × {item.product.pricePerUnit} DH
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-lg font-black text-slate-900">{((item.priceAtPurchase ?? 0) * (item.quantity ?? 0)).toFixed(2)} DH</div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Bottom Action Bar */}
                                        <div className="flex flex-wrap items-center justify-between gap-6 pt-6 border-t border-slate-50">
                                            <div className="flex items-center gap-4">
                                                {isSellerView ? (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedOrder(order);
                                                            setShowInfoModal(true);
                                                        }}
                                                        className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors"
                                                    >
                                                        Infos client
                                                    </button>
                                                ) : (
                                                    <Link
                                                        to={`/chat?userId=${order.shop.id}`}
                                                        className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors text-center"
                                                    >
                                                        Contacter le vendeur
                                                    </Link>
                                                )}
                                                {!isSellerView && order.shop.whatsappNumber && (
                                                    <a
                                                        href={`https://wa.me/${order.shop.whatsappNumber.replace(/\D/g, '').replace(/^0/, '212')}?text=${encodeURIComponent(`Bonjour, concernant ma commande #${order.id}.\nTotal: ${order.totalPrice.toFixed(2)} DH.\nJe voudrais savoir où en est ma commande.`)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors"
                                                        title="WhatsApp"
                                                    >
                                                        <MessageSquare size={18} />
                                                    </a>
                                                )}
                                            </div>

                                            {isSellerView && (
                                                <div className="flex items-center gap-4 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-3">Statut :</span>
                                                    <select
                                                        className="bg-transparent font-bold text-slate-900 outline-none pr-8 cursor-pointer border-none focus:ring-0"
                                                        value={order.status}
                                                        onChange={(e) => updateStatus(order.id, e.target.value)}
                                                    >
                                                        <option value="PENDING">En attente</option>
                                                        <option value="CONFIRMED">Confirmé</option>
                                                        <option value="SHIPPED">Expédié</option>
                                                        <option value="DELIVERED">Livré</option>
                                                        <option value="CANCELLED">Annulé</option>
                                                    </select>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Client Info Modal */}
            {showInfoModal && selectedOrder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-[3rem] w-full max-w-lg overflow-hidden shadow-2xl animate-scale-in">
                        <div className="bg-slate-900 p-8 text-white relative">
                            <button onClick={() => setShowInfoModal(false)} className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
                                <ChevronRight size={32} className="rotate-90 sm:rotate-0" />
                            </button>
                            <UserIcon size={48} className="text-emerald-400 mb-6" />
                            <h2 className="text-3xl font-black mb-2">Infos client</h2>
                            <p className="text-white/60 font-medium">Pour la commande #{selectedOrder.id}</p>
                        </div>
                        <div className="p-10 space-y-8 text-left">
                            <div className="flex items-center justify-between gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <div className="text-left flex-1">
                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Nom</span>
                                    <p className="text-lg font-black text-slate-900">{selectedOrder.buyer.name || 'Nom non renseigné'}</p>
                                </div>
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm">
                                    <UserIcon size={24} />
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <div className="text-left flex-1">
                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Email</span>
                                    <p className="text-lg font-bold text-slate-900">{selectedOrder.buyer.email}</p>
                                </div>
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm">
                                    <AlertCircle size={24} />
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <div className="text-left flex-1">
                                    <span className="text-[10px] block font-black uppercase tracking-widest text-slate-400 mb-1">Email</span>
                                    <p className="text-lg font-bold text-slate-900">{selectedOrder.buyer.email}</p>
                                </div>
                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-slate-400 shadow-sm">
                                    <AlertCircle size={24} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => setShowInfoModal(false)}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-2xl font-black transition-all"
                                >
                                    Fermer
                                </button>
                                <Link
                                    to={`/chat?userId=${selectedOrder.buyer.id}`}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-black text-center transition-all shadow-lg shadow-emerald-500/20"
                                >
                                    Envoyer un message
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

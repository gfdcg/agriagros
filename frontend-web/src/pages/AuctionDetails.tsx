import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Clock, Tag, User, AlertCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';

const AuctionDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [auction, setAuction] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [bidAmount, setBidAmount] = useState('');
    const [bidError, setBidError] = useState('');
    const [bidSuccess, setBidSuccess] = useState('');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        fetchAuction();

        const socket = io('http://localhost:3000');

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
            socket.emit('joinAuction', id);
        });

        socket.on('bidUpdated', (updatedAuction) => {
            setAuction(updatedAuction);
            setBidSuccess('Une nouvelle offre a été faite !');
            setTimeout(() => setBidSuccess(''), 3000);
        });

        socket.on('auctionEnded', (data) => {
            if (data.auctionId === parseInt(id!)) {
                fetchAuction(); // Refresh to get final state
            }
        });

        return () => {
            socket.emit('leaveAuction', id);
            socket.disconnect();
        };
    }, [id]);

    useEffect(() => {
        if (!auction || !auction.endTime) {
            if (auction && !auction.endTime) setTimeLeft('Sans limite');
            return;
        }

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const end = new Date(auction.endTime).getTime();
            const distance = end - now;

            if (distance < 0) {
                setTimeLeft('Terminé');
                clearInterval(timer);
                return;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            setTimeLeft(`${days}j ${hours}h ${minutes}m ${seconds}s`);
        }, 1000);

        return () => clearInterval(timer);
    }, [auction]);

    const fetchAuction = async () => {
        try {
            const response = await api.get(`/auctions/${id}`);
            setAuction(response.data);
        } catch (error) {
            console.error('Error fetching auction:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBid = async (e: React.FormEvent) => {
        e.preventDefault();
        setBidError('');
        setBidSuccess('');

        if (!user) {
            navigate('/login');
            return;
        }

        if (user.role === 'SELLER') {
            setBidError('Les vendeurs ne peuvent pas faire d\'offre.');
            return;
        }

        try {
            await api.post(`/auctions/${id}/bid`, { amount: parseFloat(bidAmount) });
            setBidAmount('');
            setBidSuccess('Votre offre a été soumise avec succès !');
            fetchAuction();
        } catch (err: any) {
            setBidError(err.response?.data?.message || err.message || 'Erreur lors de la soumission de l\'offre.');
        }
    };

    const handleAcceptBid = async (bidId: number) => {
        if (!window.confirm('Voulez-vous accepter cette offre et clôturer l\'enchère ?')) return;

        try {
            const response = await api.post(`/auctions/${id}/accept-bid/${bidId}`);
            const { auction: updatedAuction, orderId } = response.data;

            setAuction(updatedAuction);
            alert('Offre acceptée ! Contactez l\'acheteur via la messagerie interne.');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Erreur lors de l\'acceptation de l\'offre.');
        }
    };

    if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div></div>;
    if (!auction) return <div className="text-center p-20">Cette enchère est introuvable.</div>;

    const isSeller = user?.id === auction.seller.id;

    // Parse images safely
    let imageUrl = 'https://via.placeholder.com/600';
    try {
        const parsedImages = typeof auction.product.images === 'string' ? JSON.parse(auction.product.images) : auction.product.images;
        if (Array.isArray(parsedImages) && parsedImages.length > 0) {
            imageUrl = `http://localhost:3000${parsedImages[0]}`;
        }
    } catch (e) { }

    const minBid = (auction.currentPrice || auction.startPrice || 0) + 1;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <button onClick={() => navigate('/auctions')} className="inline-flex items-center text-gray-500 hover:text-green-600 mb-6 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm hover:shadow-md">
                <ArrowLeft size={20} className="mr-2" /> Retour aux enchères
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Image Section */}
                <div className="space-y-4">
                    <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border border-gray-100">
                        <img src={imageUrl} alt={auction.product.name} className="w-full h-full object-cover" />
                    </div>
                </div>

                {/* Details Section */}
                <div className="space-y-8">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <span className={`px-3 py-1 rounded-full text-sm font-bold ${auction.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {auction.status === 'ACTIVE' ? 'Active' : 'Terminée'}
                                </span>
                                {auction.endTime && (
                                    <span className="text-gray-500 text-sm">Se termine le {new Date(auction.endTime).toLocaleDateString()}</span>
                                )}
                                <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1.5 shadow-sm">
                                    📦 {auction.quantity} cartons
                                </span>
                                {auction.product?.piecesPerCarton && (
                                    <span className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1.5 shadow-sm">
                                        🧩 {auction.product.piecesPerCarton} pièces/carton
                                    </span>
                                )}
                            </div>
                            {auction.acceptedBid && (
                                <Link to={`/chat?userId=${auction.acceptedBid.bidder.id}&productId=${auction.product.id}`} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">
                                    Contacter l'acheteur
                                </Link>
                            )}
                        </div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">{auction.product.name}</h1>
                        <p className="text-gray-600 text-lg leading-relaxed">{auction.product.description}</p>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 space-y-6">
                        <div className="flex justify-between items-center pb-6 border-b border-gray-100">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Prix actuel pour tous les cartons</p>
                                <p className="text-4xl font-bold text-green-600">{auction.currentPrice?.toLocaleString() || '0'} MAD</p>
                                {auction.quantity && (
                                    <p className="text-xs text-gray-400 mt-1">Environ {((auction.currentPrice || 0) / auction.quantity).toFixed(2)} MAD/carton</p>
                                )}
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 mb-1">Temps restant</p>
                                <p className="text-xl font-mono font-bold text-red-500 flex items-center justify-end gap-2">
                                    <Clock size={20} /> {timeLeft}
                                </p>
                            </div>
                        </div>

                        {auction.status === 'ACTIVE' && user?.role === 'BUYER' && (
                            <form onSubmit={handleBid} className="space-y-4">
                                {bidError && (
                                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2">
                                        <AlertCircle size={16} /> {bidError}
                                    </div>
                                )}
                                {bidSuccess && (
                                    <div className="p-3 bg-green-50 text-green-600 text-sm rounded-lg flex items-center gap-2">
                                        <Tag size={16} /> {bidSuccess}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Votre offre pour tous les cartons (minimum {minBid.toLocaleString()} MAD)</label>

                                    <div className="flex gap-4">
                                        <input
                                            type="number"
                                            value={bidAmount}
                                            onChange={(e) => setBidAmount(e.target.value)}
                                            min={minBid}
                                            step="0.5"
                                            placeholder={`Min. ${minBid}`}
                                            className="flex-1 rounded-xl border-gray-300 border p-3 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-lg"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            className="px-8 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20 whitespace-nowrap"
                                        >
                                            Faire une offre
                                        </button>
                                    </div>
                                    {bidAmount && auction.quantity && (
                                        <p className="text-xs text-emerald-600 mt-2 font-medium">Votre offre sera de {(parseFloat(bidAmount) / auction.quantity).toFixed(2)} MAD/carton.</p>
                                    )}
                                </div>
                            </form>
                        )}

                        {auction.status === 'ACTIVE' && isSeller && (
                            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                                <p className="text-emerald-700 text-sm font-medium">Vous êtes le vendeur. Vous pouvez accepter n'importe quelle offre ci-dessous.</p>
                            </div>
                        )}

                        {user?.role === 'SELLER' && !isSeller && auction.status === 'ACTIVE' && (
                            <div className="p-4 bg-orange-50 rounded-xl border border-orange-200 flex items-start gap-3">
                                <AlertCircle className="text-orange-500 mt-0.5 flex-shrink-0" size={20} />
                                <div>
                                    <h4 className="text-sm font-bold text-orange-800">Fonctionnalité d'achat non disponible</h4>
                                    <p className="text-orange-700 text-sm mt-1">Les vendeurs ne peuvent pas participer aux enchères. Il vous faut un compte acheteur pour faire une offre.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <User size={20} /> Historique des offres
                        </h3>
                        <div className="space-y-3">
                            {auction.bids?.length === 0 ? (
                                <p className="text-gray-500 text-sm">Personne n'a encore fait d'offre. Soyez le premier !</p>
                            ) : (
                                auction.bids.map((bid: any) => (
                                    <div key={bid.id} className={`flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border ${auction.acceptedBidId === bid.id ? 'border-blue-500 border-2' : 'border-transparent'}`}>
                                        <div>
                                            <p className="font-medium text-gray-900">{bid.bidder.email} {auction.acceptedBidId === bid.id && <span className="ml-2 bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full uppercase font-black tracking-widest">Gagnant</span>}</p>
                                            <p className="text-xs text-gray-500">{new Date(bid.createdAt).toLocaleString()}</p>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <p className="font-bold text-green-600">{bid.amount.toLocaleString()} MAD</p>
                                            {isSeller && auction.status === 'ACTIVE' && (
                                                <button
                                                    onClick={() => handleAcceptBid(bid.id)}
                                                    className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-emerald-700 transition-colors"
                                                >
                                                    Accepter
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuctionDetails;

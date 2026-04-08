import { useState, useEffect } from 'react';

import AuctionCard from '../components/AuctionCard';
import api from '../services/api';
import { Gavel, Search, Filter } from 'lucide-react';
import CreateAuctionModal from '../components/CreateAuctionModal';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';

const Auctions = () => {
    const [auctions, setAuctions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        fetchAuctions();

        const socket = io('http://localhost:3000');

        socket.on('connect', () => {
            console.log('Connected to WebSocket');
        });

        socket.on('auctionCreated', (newAuction) => {
            setAuctions((prev) => {
                if (prev.some(a => a.id === newAuction.id)) return prev;
                return [newAuction, ...prev];
            });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const fetchAuctions = async () => {
        try {
            const response = await api.get('/auctions');
            setAuctions(response.data);
        } catch (error) {
            console.error('Error fetching auctions:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="space-y-8">
                {/* Hero Section */}
                <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-gray-900 to-green-900 text-white shadow-2xl">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1551218808-94e220e084d2?q=80&w=2000&auto=format&fit=crop')] opacity-20 bg-cover bg-center mix-blend-overlay"></div>
                    <div className="relative z-10 px-8 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="space-y-4 max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/20 border border-green-400/30 text-green-300 text-sm font-medium backdrop-blur-sm">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                                </span>
                                En direct
                            </div>
                            <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                                Enchères <span className="text-green-400">exclusives</span>
                            </h1>
                            <p className="text-lg text-gray-200">
                                Participez en temps réel aux meilleures enchères. Faites votre offre pour obtenir les meilleurs produits agricoles.
                            </p>
                        </div>

                        {user?.role === 'SELLER' && (
                            <button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="group relative px-6 py-3 bg-white text-green-900 font-bold rounded-xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-green-100 to-white opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <Gavel size={20} className="relative z-10" />
                                <span className="relative z-10">Créer une enchère</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Rechercher des enchères..."
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                        />
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 border border-gray-200 transition-colors">
                            <Filter size={18} />
                            <span>Filtres</span>
                        </button>
                    </div>
                </div>

                {/* Auctions Grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-600"></div>
                    </div>
                ) : auctions.length === 0 ? (
                    <div className="text-center py-20 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <Gavel className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">Aucune enchère pour le moment</h3>
                        <p className="text-gray-500 mt-1">Revenez plus tard pour voir les nouveautés.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {auctions.map((auction) => (
                            <AuctionCard key={auction.id} auction={auction} />
                        ))}
                    </div>
                )}
            </div>

            {
                isCreateModalOpen && (
                    <CreateAuctionModal onClose={() => setIsCreateModalOpen(false)} onCreated={fetchAuctions} />
                )
            }
        </>
    );
};

export default Auctions;

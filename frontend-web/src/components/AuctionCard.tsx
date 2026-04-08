import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Tag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Auction {
    id: number;
    product: {
        name: string;
        images: string;
        description: string;
    };
    currentPrice: number;
    startPrice?: number;
    quantity?: number;
    endTime: string | null;
    _count?: {
        bids: number;
    };
}

interface AuctionCardProps {
    auction: Auction;
}

const AuctionCard: React.FC<AuctionCardProps> = ({ auction }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        if (!auction.endTime) {
            setTimeLeft('Sans limite');
            return;
        }

        const timer = setInterval(() => {
            const now = new Date().getTime();
            const end = new Date(auction.endTime!).getTime();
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
    }, [auction.endTime]);

    // Parse images safely
    let imageUrl = 'https://via.placeholder.com/300';
    try {
        const parsedImages = typeof auction.product.images === 'string' ? JSON.parse(auction.product.images) : auction.product.images;
        if (Array.isArray(parsedImages) && parsedImages.length > 0) {
            imageUrl = `http://localhost:3000${parsedImages[0]}`;
        }
    } catch (e) {
        // Keep placeholder
    }

    const currentPriceDisplay = auction.currentPrice || auction.startPrice || 0;

    return (
        <Link to={`/auctions/${auction.id}`} className="block group">
            <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 h-full flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                        src={imageUrl}
                        alt={auction.product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1.5 shadow-lg">
                        <Clock size={14} className="animate-pulse" />
                        {timeLeft}
                    </div>
                    {auction.quantity && (
                        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-emerald-800 border border-emerald-100 px-2.5 py-1.5 rounded-lg text-xs font-black shadow-xl flex items-center gap-1.5 transition-transform group-hover:scale-105">
                            📦 {auction.quantity} cartons
                        </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <h3 className="text-white font-bold text-lg truncate">{auction.product.name}</h3>
                    </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-500 text-sm flex items-center gap-1">
                                <Tag size={14} /> {auction._count?.bids || 0} offres
                            </span>
                        </div>

                        <div className="mb-4">
                            <p className="text-sm text-gray-500 mb-1">Prix actuel</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-2xl font-bold text-green-600">
                                    {currentPriceDisplay.toLocaleString()} MAD
                                </p>
                            </div>
                            {auction.quantity && currentPriceDisplay > 0 && (
                                <p className="text-xs text-gray-400 mt-1 font-medium">~ {(currentPriceDisplay / auction.quantity).toFixed(2)} MAD/carton</p>
                            )}
                        </div>
                    </div>

                    {user?.role !== 'SELLER' && (
                        <button className="w-full bg-green-600 text-white py-2.5 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-lg shadow-green-600/20">
                            Faire une offre
                        </button>
                    )}
                    {user?.role === 'SELLER' && (
                        <div className="w-full bg-gray-100 text-gray-600 py-2.5 rounded-lg font-semibold text-center text-sm">
                            Voir les informations
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default AuctionCard;

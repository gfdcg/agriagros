import React, { useState, useEffect } from 'react';
import { X, Gavel } from 'lucide-react';
import api from '../services/api';

interface Product {
    id: number;
    name: string;
    images: string;
}

interface CreateAuctionModalProps {
    onClose: () => void;
    onCreated: () => void;
}

const CreateAuctionModal: React.FC<CreateAuctionModalProps> = ({ onClose, onCreated }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<string>('');
    const [quantity, setQuantity] = useState<string>('');
    const [startPrice, setStartPrice] = useState('');
    const [duration, setDuration] = useState('24'); // Hours
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        // Fetch seller's products
        const fetchProducts = async () => {
            try {
                const response = await api.get('/products/my-products');
                setProducts(response.data);
            } catch (err) {
                console.error("Failed to fetch products", err);
            }
        };
        fetchProducts();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data: any = {
                productId: parseInt(selectedProduct),
                quantity: parseFloat(quantity),
            };

            if (startPrice) {
                data.startPrice = parseFloat(startPrice);
            }

            if (duration !== 'none') {
                const endTime = new Date();
                endTime.setHours(endTime.getHours() + parseInt(duration));
                data.endTime = endTime.toISOString();
            }

            await api.post('/auctions', data);

            onCreated();
            onClose();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to create auction');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Gavel className="text-green-600" />
                        Créer une nouvelle enchère
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Produit</label>
                        <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                            required
                        >
                            <option value="">Choisir le produit</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Seuls vos produits peuvent être mis aux enchères.</p>
                    </div>

                    {selectedProduct && (() => {
                        const selectedProductDetails = products.find(p => p.id.toString() === selectedProduct);
                        return selectedProductDetails ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Quantité (cartons)</label>
                                <input
                                    type="number"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                                    placeholder={`Entre ${(selectedProductDetails as any).minQuantity || 1} et ${(selectedProductDetails as any).stock || 1}`}
                                    min={(selectedProductDetails as any).minQuantity || 1}
                                    max={(selectedProductDetails as any).stock || 1}
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">La quantité doit être comprise entre le stock disponible et le minimum de vente.</p>
                            </div>
                        ) : null;
                    })()}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Prix de départ pour tous les cartons (MAD) <span className="text-gray-400 font-normal">(optionnel)</span></label>
                        <input
                            type="number"
                            value={startPrice}
                            onChange={(e) => setStartPrice(e.target.value)}
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                            placeholder="0.00"
                            min="0"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Durée <span className="text-gray-400 font-normal">(optionnel)</span></label>
                        <select
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                        >
                            <option value="none">Sans limite (clôture manuelle)</option>
                            <option value="1">1 heure</option>
                            <option value="6">6 heures</option>
                            <option value="12">12 heures</option>
                            <option value="24">24 heures (1 jour)</option>
                            <option value="48">48 heures (2 jours)</option>
                            <option value="72">72 heures (3 jours)</option>
                        </select>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Création...' : 'Publier l\'enchère'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateAuctionModal;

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
                        دير مزاد جديد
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
                        <label className="block text-sm font-medium text-gray-700 mb-1">المنتج</label>
                        <select
                            value={selectedProduct}
                            onChange={(e) => setSelectedProduct(e.target.value)}
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                            required
                        >
                            <option value="">ختار المنتج</option>
                            {products.map((p) => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">المنتجات ديالك بوحدهم اللي تقدر تدير ليهم المزاد.</p>
                    </div>

                    {selectedProduct && (() => {
                        const selectedProductDetails = products.find(p => p.id.toString() === selectedProduct);
                        return selectedProductDetails ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">الكمية (كارطونات)</label>
                                <input
                                    type="number"
                                    value={quantity}
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                                    placeholder={`بين ${(selectedProductDetails as any).minQuantity || 1} و ${(selectedProductDetails as any).stock || 1}`}
                                    min={(selectedProductDetails as any).minQuantity || 1}
                                    max={(selectedProductDetails as any).stock || 1}
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">خاص الكمية تكون بين الكرطونات اللي كاينين واللي ممكن يتباعو.</p>
                            </div>
                        ) : null;
                    })()}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">ثمن البدية للكارطونات كاملين (درهم) <span className="text-gray-400 font-normal">(اختياري)</span></label>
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
                        <label className="block text-sm font-medium text-gray-700 mb-1">المدة <span className="text-gray-400 font-normal">(اختياري)</span></label>
                        <select
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                            className="w-full rounded-lg border-gray-300 border p-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                        >
                            <option value="none">بلا حد (سد يدوي)</option>
                            <option value="1">ساعة 1</option>
                            <option value="6">6 سوايع</option>
                            <option value="12">12 ساعة</option>
                            <option value="24">24 ساعة (يوم 1)</option>
                            <option value="48">48 ساعة (يومين)</option>
                            <option value="72">72 ساعة (3 أيام)</option>
                        </select>
                    </div>

                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-all shadow-lg shadow-green-600/20 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'كاري...' : 'نشر المزاد'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateAuctionModal;

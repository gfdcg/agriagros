import { useState, useEffect } from 'react';
import api from '../services/api';

interface Shop {
    id: number;
    name: string;
    description: string | null;
}

interface Category {
    id: number;
    name: string;
}

export default function ShopSetup() {
    const [shop, setShop] = useState<Shop | null>(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Category State
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [addingCategory, setAddingCategory] = useState(false);
    const [categoryMessage, setCategoryMessage] = useState('');

    useEffect(() => {
        fetchShop();
    }, []);

    const fetchShop = async () => {
        try {
            const response = await api.get('/shops/my-shop');
            setShop(response.data);
            setName(response.data.name);
            setDescription(response.data.description || '');
            fetchCategories(); // Fetch categories when shop is loaded (though categories are currently global, we might want to filter or just show all/add new)
        } catch (err) {
            console.log('No shop found');
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await api.get('/categories');
            setCategories(res.data);
        } catch (err) {
            console.error('Failed to fetch categories');
        }
    };

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;

        setAddingCategory(true);
        setCategoryMessage('');

        try {
            // Simple slug generation
            const slug = newCategoryName.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

            const res = await api.post('/categories', {
                name: newCategoryName,
                slug: slug
            });

            setCategories([...categories, res.data]);
            setNewCategoryName('');
            setCategoryMessage('Catégorie ajoutée avec succès !');
            setTimeout(() => setCategoryMessage(''), 3000);
        } catch (err: any) {
            setCategoryMessage(err.response?.data?.message || 'Échec de l\'ajout de la catégorie');
        } finally {
            setAddingCategory(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            if (shop) {
                await api.put(`/shops/${shop.id}`, { name, description });
                setMessage('Boutique mise à jour avec succès !');
            } else {
                const response = await api.post('/shops', { name, description });
                setShop(response.data);
                setMessage('Boutique créée avec succès !');
            }
            fetchShop();
        } catch (err: any) {
            setMessage(err.response?.data?.message || 'Échec de la sauvegarde de la boutique');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-6 py-12">
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-slate-900 mb-3">Paramètres de la boutique</h1>
                <p className="text-lg text-slate-600">Gérez le profil et les informations de votre boutique</p>
            </div>

            <div className="card p-8">
                {message && (
                    <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2 ${message.includes('success')
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                        : 'bg-rose-50 border border-rose-200 text-rose-700'
                        }`}>
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="label">Nom de la boutique</label>
                        <input
                            type="text"
                            required
                            className="input"
                            placeholder="Ex: Ferme Bio El Yakout"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                        <p className="text-2xs text-slate-500 mt-2">Le nom de votre boutique sera visible par tous les acheteurs</p>
                    </div>

                    <div>
                        <label className="label">Description</label>
                        <textarea
                            className="input min-h-[120px] resize-none"
                            placeholder="Donnez aux acheteurs une idée de vos produits et de votre projet..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <p className="text-2xs text-slate-500 mt-2">Décrivez ce qui rend votre boutique unique</p>
                    </div>



                    <div className="flex items-center justify-between pt-4 border-t">
                        <div className="text-sm text-slate-600">
                            {shop ? 'La boutique est configurée et active' : 'Créez votre boutique pour commencer à vendre'}
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary"
                        >
                            {loading ? 'Enregistrement...' : shop ? 'Mettre à jour' : 'Créer la boutique'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Category Management Section */}
            {shop && (
                <div className="card p-8 mt-8">
                    <h2 className="text-xl font-bold text-slate-900 mb-6">Gérer les catégories</h2>
                    <p className="text-slate-600 mb-6">Gérez des catégories spécifiques pour vos produits si elles n'existent pas.</p>

                    <form onSubmit={handleAddCategory} className="flex gap-4 mb-8">
                        <div className="flex-1">
                            <input
                                type="text"
                                className="input"
                                placeholder="Nom de la nouvelle catégorie (ex: Fruits exotiques)"
                                value={newCategoryName}
                                onChange={(e) => setNewCategoryName(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={addingCategory || !newCategoryName.trim()}
                            className="btn-secondary whitespace-nowrap"
                        >
                            {addingCategory ? 'Ajout...' : 'Ajouter une catégorie'}
                        </button>
                    </form>

                    {categoryMessage && (
                        <div className={`mb-4 text-sm font-bold ${categoryMessage.includes('success') ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {categoryMessage}
                        </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                        {categories.map(cat => (
                            <span key={cat.id} className="px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-700 border border-slate-200">
                                {cat.name}
                            </span>
                        ))}
                        {categories.length === 0 && (
                            <span className="text-slate-400 italic text-sm">Aucune catégorie. Ajoutez-en une ci-dessus.</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

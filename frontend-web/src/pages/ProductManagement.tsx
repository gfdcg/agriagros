import { useState, useEffect } from 'react';
import api from '../services/api';
import { getFullImageUrl } from '../utils/image';

interface Product {
    id: number;
    name: string;
    description: string;
    pricePerUnit: number;
    unit: string;
    stock: number;
    piecesPerCarton: number;
    minQuantity: number;
    category: {
        id: number;
        name: string;
    };
    images?: string[];
    isActive: boolean;
}

interface Category {
    id: number;
    name: string;
}

export default function ProductManagement() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [pricePerUnit, setPricePerUnit] = useState('');
    const [unit, setUnit] = useState('carton');
    const [stock, setStock] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [minQuantity, setMinQuantity] = useState('1');
    const [piecesPerCarton, setPiecesPerCarton] = useState('1');
    const [categoryId, setCategoryId] = useState('');

    // Quick Category Creation State
    const [newCategoryName, setNewCategoryName] = useState('');
    const [creatingCategory, setCreatingCategory] = useState(false);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [editingProductId, setEditingProductId] = useState<number | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    // Shop Check State
    const [shop, setShop] = useState<any>(null);
    const [checkingShop, setCheckingShop] = useState(true);
    const [shopName, setShopName] = useState('');
    const [shopDescription, setShopDescription] = useState('');
    const [shopLogoUrl, setShopLogoUrl] = useState('');
    const [shopLogoFile, setShopLogoFile] = useState<File | null>(null);

    useEffect(() => {
        checkShopAndFetch();
    }, []);

    const checkShopAndFetch = async () => {
        setCheckingShop(true);
        try {
            const shopRes = await api.get('/shops/my-shop');
            setShop(shopRes.data);
            if (shopRes.data) {
                fetchProducts();
                fetchCategories();
            }
        } catch (err) {
            console.log('No shop found or error');
        } finally {
            setCheckingShop(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data);
            if (response.data.length > 0) {
                setCategoryId(response.data[0].id.toString());
            }
        } catch (err) {
            console.error('Failed to fetch categories');
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products/my-products');
            setProducts(response.data);
        } catch (err) {
            console.error('Failed to fetch products');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return;
        try {
            await api.delete(`/products/${id}`);
            setProducts(products.filter(p => p.id !== id));
            setMessage('Produit supprimé avec succès');
        } catch (err: any) {
            console.error('Delete error:', err);
            const errorMsg = err.response?.data?.message || 'Échec de la suppression du produit';
            alert(errorMsg);
        }
    };

    const handleEdit = (product: Product) => {
        setIsEditing(true);
        setEditingProductId(product.id);
        setName(product.name);
        setDescription(product.description);
        setPricePerUnit(product.pricePerUnit.toString());
        setUnit(product.unit);
        setStock(product.stock.toString());
        setMinQuantity(product.minQuantity.toString());
        setPiecesPerCarton(product.piecesPerCarton.toString());
        setCategoryId(product.category?.id?.toString() || '');
        setImageUrl(product.images?.[0] || '');
        setSelectedFile(null);
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setIsEditing(false);
        setEditingProductId(null);
        setName('');
        setDescription('');
        setPricePerUnit('');
        setStock('');
        setMinQuantity('1');
        setPiecesPerCarton('1');
        setImageUrl('');
        setSelectedFile(null);
    };

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) return;
        setCreatingCategory(true);
        try {
            const slug = newCategoryName.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            const res = await api.post('/categories', { name: newCategoryName, slug });

            // Add new category and select it
            const newCat = res.data;
            setCategories([...categories, newCat]);
            setCategoryId(newCat.id.toString());

            // Close modal - if it were open (deprecated)
            setNewCategoryName('');
        } catch (err) {
            alert('Failed to create category');
        } finally {
            setCreatingCategory(false);
        }
    };

    const handleCreateShop = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        let finalLogoUrl = shopLogoUrl;

        try {
            if (shopLogoFile) {
                const formData = new FormData();
                formData.append('file', shopLogoFile);
                const uploadRes = await api.post('/uploads', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                finalLogoUrl = uploadRes.data.url;
            }

            const res = await api.post('/shops', {
                name: shopName,
                description: shopDescription,
                logoUrl: finalLogoUrl
            });

            setShop(res.data);
            setMessage('Boutique créée avec succès !');
            fetchProducts();
            fetchCategories();
        } catch (err: any) {
            setMessage(err.response?.data?.message || 'Échec de l\'ajout de la boutique');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        let finalImageUrl = imageUrl;

        try {
            // Upload file if selected
            if (selectedFile) {
                setUploading(true);
                const formData = new FormData();
                formData.append('file', selectedFile);
                const uploadRes = await api.post('/uploads', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                finalImageUrl = uploadRes.data.url;
                setUploading(false);
            }

            const productData = {
                name,
                description,
                pricePerUnit: parseFloat(pricePerUnit),
                unit,
                stock: parseInt(stock),
                minQuantity: parseFloat(minQuantity),
                piecesPerCarton: parseInt(piecesPerCarton),
                categoryId: parseInt(categoryId),
                images: finalImageUrl ? [finalImageUrl] : (imageUrl ? [imageUrl] : [])
            };

            if (isEditing && editingProductId) {
                await api.patch(`/products/${editingProductId}`, productData);
                setMessage('Produit mis à jour avec succès !');
            } else {
                await api.post('/products', productData);
                setMessage('Produit ajouté avec succès !');
            }

            fetchProducts();
            resetForm();
        } catch (err: any) {
            setUploading(false);
            setMessage(err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'add'} product`);
        } finally {
            setLoading(false);
        }
    };

    if (checkingShop) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (!shop) {
        return (
            <div className="max-w-3xl mx-auto px-6 py-12">
                <div className="mb-12 text-center">
                    <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-600">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    </div>
                    <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Configurez votre boutique</h1>
                    <p className="text-lg text-slate-600">Vous devez créer une boutique avant de pouvoir ajouter des produits au catalogue.</p>
                </div>

                <div className="card p-8 border-none shadow-2xl bg-white relative overflow-hidden">
                    {message && (
                        <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-medium ${message.includes('succès')
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                            : 'bg-rose-50 border border-rose-200 text-rose-700'
                            }`}>
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleCreateShop} className="space-y-6">
                        <div>
                            <label className="label">Nom de la boutique</label>
                            <input
                                type="text"
                                required
                                className="input"
                                placeholder="Ex: Ferme Bio El Yakout"
                                value={shopName}
                                onChange={(e) => setShopName(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="label">Description</label>
                            <textarea
                                className="input min-h-[120px] resize-none"
                                placeholder="Description de la boutique et de vos produits..."
                                value={shopDescription}
                                onChange={(e) => setShopDescription(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="label">Logo de la boutique</label>
                            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setShopLogoFile(e.target.files[0]);
                                            const reader = new FileReader();
                                            reader.onload = (ev) => setShopLogoUrl(ev.target?.result as string);
                                            reader.readAsDataURL(e.target.files[0]);
                                        }
                                    }}
                                />
                                {shopLogoUrl ? (
                                    <div className="relative">
                                        <img src={shopLogoUrl} alt="Preview" className="h-32 mx-auto rounded-lg object-contain" />
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setShopLogoUrl('');
                                                setShopLogoFile(null);
                                            }}
                                            className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-md hover:bg-rose-600 z-10"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-slate-500">
                                        <svg className="w-10 h-10 mx-auto mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        <p className="font-medium text-sm">Cliquez pour télécharger le logo</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full py-4 text-lg"
                        >
                            {loading ? 'Création...' : 'Créer ma boutique'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-slate-900 mb-3">Catalogue des produits</h1>
                <p className="text-lg text-slate-600">Gérez votre stock et vos produits</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    {/* Add Product Form */}
                    <div className="card p-8 border-none shadow-2xl bg-white relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4">
                            {isEditing && (
                                <button onClick={resetForm} className="text-slate-400 hover:text-rose-500 transition-colors">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            )}
                        </div>
                        <h2 className="text-2xl font-black text-slate-900 mb-2">
                            {isEditing ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
                        </h2>
                        <p className="text-slate-500 mb-8 text-sm">
                            {isEditing ? 'Mettez à jour les informations du produit ci-dessous' : 'Mettez un nouveau produit agricole sur le marché'}
                        </p>

                        {message && (
                            <div className={`mb-4 px-3 py-2 rounded-xl text-2xs font-medium ${message.includes('succès') || message.includes('success')
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                                }`}>
                                {message}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Nom du produit</label>
                                <input
                                    type="text"
                                    required
                                    className="input text-sm"
                                    placeholder="Ex: Tomates Bio"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="label">Description</label>
                                <textarea
                                    className="input text-sm min-h-[80px] resize-none"
                                    placeholder="Détails du produit..."
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="label">Image du produit</label>
                                <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setSelectedFile(e.target.files[0]);
                                                const reader = new FileReader();
                                                reader.onload = (ev) => setImageUrl(ev.target?.result as string);
                                                reader.readAsDataURL(e.target.files[0]);
                                            }
                                        }}
                                    />
                                    {imageUrl ? (
                                        <div className="relative">
                                            <img src={getFullImageUrl(imageUrl)} alt="Preview" className="h-32 mx-auto rounded-lg object-contain" />
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setImageUrl('');
                                                    setSelectedFile(null);
                                                }}
                                                className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-md hover:bg-rose-600 z-10"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-slate-500">
                                            <svg className="w-10 h-10 mx-auto mb-2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            <p className="font-medium text-sm">Cliquez pour télécharger une image</p>
                                            <p className="text-xs mt-1">PNG, JPG jusqu'à 5 Mo</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="label">Catégorie</label>
                                    <select
                                        className="input text-sm w-full"
                                        value={categoryId}
                                        onChange={(e) => setCategoryId(e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>Choisir une catégorie</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Unité</label>
                                    <input
                                        type="text"
                                        disabled
                                        className="input text-sm bg-slate-50 cursor-not-allowed font-bold text-emerald-600"
                                        value="Par carton"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="label">Prix (par carton)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">DH</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            className="input text-sm pl-16 font-bold"
                                            placeholder="10.00"
                                            value={pricePerUnit}
                                            onChange={(e) => setPricePerUnit(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">Stock disponible</label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            required
                                            className="input text-sm flex-1 font-bold"
                                            placeholder="100"
                                            value={stock}
                                            onChange={(e) => setStock(e.target.value)}
                                        />
                                        <span className="text-xs text-slate-500 font-bold uppercase">cartons</span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="label">Quantité min.</label>
                                    <input
                                        type="number"
                                        required
                                        className="input text-sm font-bold"
                                        placeholder="1"
                                        value={minQuantity}
                                        onChange={(e) => setMinQuantity(e.target.value)}
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">cartons</p>
                                </div>
                                <div>
                                    <label className="label">Pièces par carton</label>
                                    <input
                                        type="number"
                                        required
                                        className="input text-sm font-bold"
                                        placeholder="24"
                                        value={piecesPerCarton}
                                        onChange={(e) => setPiecesPerCarton(e.target.value)}
                                    />
                                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">pièces / carton</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className={`btn-primary w-full text-sm ${isEditing ? 'bg-blue-600 border-blue-600 hover:bg-blue-700' : ''}`}
                            >
                                {loading ? (uploading ? 'Téléchargement...' : (isEditing ? 'Mise à jour...' : 'Ajout...')) : (isEditing ? 'Mettre à jour le produit' : 'Ajouter le produit')}
                            </button>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="btn-ghost w-full mt-2 text-sm text-slate-500"
                                >
                                    Annuler la modification
                                </button>
                            )}
                        </form>
                    </div>

                    {/* Manage Categories Section */}
                    <div className="card p-8 border-none shadow-xl bg-white">
                        <h2 className="text-xl font-black text-slate-900 mb-2">Gérer les catégories</h2>
                        <p className="text-slate-500 mb-6 text-xs italic">Ajoutez de nouvelles catégories pour mieux organiser vos produits.</p>

                        <div className="space-y-4">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    className="input text-sm flex-1"
                                    placeholder="Nouvelle catégorie..."
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                />
                                <button
                                    onClick={handleCreateCategory}
                                    disabled={creatingCategory || !newCategoryName.trim()}
                                    className="btn-primary px-4 text-sm"
                                >
                                    {creatingCategory ? '...' : '+'}
                                </button>
                            </div>

                            <div className="bg-slate-50 rounded-xl p-4 max-h-[200px] overflow-y-auto">
                                <div className="flex flex-wrap gap-2">
                                    {categories.map((cat) => (
                                        <div
                                            key={cat.id}
                                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${categoryId === cat.id.toString()
                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                                                }`}
                                            onClick={() => setCategoryId(cat.id.toString())}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            {cat.name}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Products List */}
                <div className="lg:col-span-2">
                    {products.length === 0 ? (
                        <div className="card p-16 text-center">
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                <svg width="32" height="32" className="text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">Aucun produit pour le moment</h3>
                            <p className="text-slate-600 text-sm">Ajoutez votre premier produit pour commencer à vendre</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {products.map((product) => (
                                <div key={product.id} className="card card-hover p-6">
                                    <div className="flex gap-6">
                                        {/* Product Thumbnail */}
                                        <div className="w-24 h-24 bg-slate-100 rounded-2xl overflow-hidden flex-shrink-0 border border-slate-100">
                                            {product.images?.[0] ? (
                                                <img src={getFullImageUrl(product.images[0])} alt={product.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1 flex justify-between items-start text-left">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="text-lg font-bold text-slate-900">{product.name}</h3>
                                                    <span className={`badge ${product.stock > 0 ? 'badge-success' : 'badge-error'}`}>
                                                        {product.stock > 0 ? 'Disponible' : 'Épuisé'}
                                                    </span>
                                                    {product.category && (
                                                        <span className="badge badge-info">{product.category.name}</span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-slate-600 mb-4">{product.description}</p>

                                                <div className="grid grid-cols-4 gap-4 text-sm">
                                                    <div>
                                                        <div className="text-2xs font-bold uppercase text-slate-400 mb-1">Prix</div>
                                                        <div className="font-bold text-emerald-600">{product.pricePerUnit} DH / carton</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-2xs font-bold uppercase text-slate-400 mb-1">Stock</div>
                                                        <div className="font-semibold text-slate-900">
                                                            {product.stock} cartons
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <div className="text-2xs font-bold uppercase text-slate-400 mb-1">Unité</div>
                                                        <div className="font-semibold text-slate-900">Carton</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-2xs font-bold uppercase text-slate-400 mb-1">Min. commande</div>
                                                        <div className="font-semibold text-slate-900">{product.minQuantity} cartons</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-2xs font-bold uppercase text-slate-400 mb-1">ID</div>
                                                        <div className="font-mono text-slate-600">#{product.id}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-col gap-2">
                                                <button
                                                    onClick={() => handleEdit(product)}
                                                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors border border-blue-100"
                                                    title="Edit Product"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(product.id)}
                                                    className="p-2 hover:bg-rose-50 text-rose-600 rounded-lg transition-colors border border-rose-100"
                                                    title="Delete Product"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}

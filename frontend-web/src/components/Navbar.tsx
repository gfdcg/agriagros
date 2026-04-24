import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import logo from '../assets/logo.png';

export default function Navbar() {
    const { logout, user } = useAuth();
    const { itemCount } = useCart();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path ? 'nav-link-active' : 'nav-link';

    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-white/20 shadow-sm transition-all">
            <div className="max-w-7xl mx-auto px-6">
                <div className="flex justify-between h-20 items-center">
                    <div className="flex items-center gap-12">
                        <Link to="/" className="flex items-center gap-3 group">
                            <img
                                src={logo}
                                alt="Agrigros Logo"
                                className="h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                            />
                        </Link>

                        <div className="hidden lg:flex items-center gap-2">
                            <Link to="/" className={isActive('/')}>Marché</Link>
                            <Link to="/auctions" className={isActive('/auctions')}>Enchères</Link>
                            <Link to="/ai-assistant" className={isActive('/ai-assistant')}>Assistant IA</Link>
                            {user?.role !== 'SELLER' && (
                                <Link to="/shops" className={isActive('/shops')}>Boutiques</Link>
                            )}
                            {user?.role === 'SELLER' && (
                                <>
                                    <Link to="/dashboard" className={isActive('/dashboard')}>Tableau de bord</Link>
                                    <Link to="/products" className={isActive('/products')}>Mes produits</Link>
                                    <Link to="/orders" className={isActive('/orders')}>Mes ventes</Link>
                                    <Link to="/chat" className={isActive('/chat')}>Messages</Link>
                                </>
                            )}
                            {user?.role === 'BUYER' && (
                                <>
                                    <Link to="/orders" className={isActive('/orders')}>Mes achats</Link>
                                    <Link to="/chat" className={isActive('/chat')}>Messages</Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {user?.role === 'SELLER' && (
                            <Link
                                to="/products"
                                className="hidden md:flex btn-primary py-2 px-4 text-sm items-center gap-2 shadow-emerald-500/20"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                                Ajouter produit
                            </Link>
                        )}

                        {/* Cart Icon */}
                        <Link to="/cart" className="relative p-2 hover:bg-slate-100 rounded-xl transition-colors group">
                            <svg className="w-6 h-6 text-slate-600 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                            {itemCount > 0 && (
                                <span className="absolute top-0 right-0 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white transform translate-x-1 -translate-y-1 shadow-sm">
                                    {itemCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                                <div className="hidden sm:block text-right">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mb-1 border border-emerald-100">{user.role === 'SELLER' ? 'Vendeur' : user.role === 'BUYER' ? 'Acheteur' : 'Visiteur'}</div>
                                    <div className="text-sm font-bold text-slate-700 leading-none">{user.email?.split('@')[0] || 'Utilisateur'}</div>
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="btn-ghost p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                                    title="Déconnexion"
                                >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4 pl-4 border-l border-slate-200">
                                <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-emerald-600">Connexion</Link>
                                <Link to="/register" className="btn-primary py-2 px-6 text-sm">S'inscrire</Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

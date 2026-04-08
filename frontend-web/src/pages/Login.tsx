import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import logo from '../assets/logo.png';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data.access_token, response.data.user);
            navigate('/');
        } catch (err: any) {
            console.error('Login error:', err);
            if (!err.response) {
                setError('Impossible de contacter le serveur. Est-il lancé ?');
            } else if (err.response.status === 401) {
                const message = err.response?.data?.message;
                if (message?.toLowerCase().includes('verify')) {
                    setError('Veuillez vérifier votre email avant de vous connecter.');
                    setTimeout(() => {
                        navigate(`/verify-email?email=${encodeURIComponent(email)}`);
                    }, 2000);
                } else {
                    setError('Identifiants incorrects.');
                }
            } else {
                setError(err.response?.data?.message || 'Une erreur est survenue lors de la connexion.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] relative overflow-hidden font-inter">
            {/* Premium Background Elements */}
            <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] bg-emerald-200/40 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] bg-teal-200/30 rounded-full blur-[120px] animate-pulse delay-700"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

            <div className="w-full max-w-[1150px] grid lg:grid-cols-2 bg-white rounded-[48px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-white/20 relative z-10 backdrop-blur-sm">

                {/* Visual Side */}
                <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 relative h-full">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] mix-blend-overlay opacity-40 object-cover scale-105 transition-transform duration-[10s] hover:scale-100"></div>

                    <div className="relative z-10 bg-white/5 backdrop-blur-md p-10 rounded-[32px] border border-white/10 shadow-2xl">
                        <h1 className="text-5xl font-black text-white leading-[1.1] mb-8 tracking-tight">
                            L'ère nouvelle du <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl">commerce de gros</span> agricole.
                        </h1>
                        <p className="text-xl text-slate-300 max-w-sm leading-relaxed font-medium">
                            Connectez-vous pour accéder au plus grand réseau de distribution directe de produits agricoles.
                        </p>
                    </div>

                    <div className="relative z-10 grid grid-cols-2 gap-8 pt-12 border-t border-white/10">
                        <div className="group cursor-default">
                            <div className="text-4xl font-black text-white mb-2 transition-transform group-hover:scale-110 origin-right">100%</div>
                            <div className="text-xs text-slate-400 uppercase tracking-[0.2em] font-bold">Produits certifiés</div>
                        </div>
                        <div className="group cursor-default">
                            <div className="text-4xl font-black text-white mb-2 transition-transform group-hover:scale-110 origin-right">24/7</div>
                            <div className="text-xs text-slate-400 uppercase tracking-[0.2em] font-bold">Marché actif</div>
                        </div>
                    </div>
                </div>

                {/* Form Side */}
                <div className="p-10 md:p-20 flex flex-col justify-center bg-white/80 backdrop-blur-xl relative">
                    {/* Logo Section */}
                    <div className="flex justify-center lg:justify-start mb-16 transform transition-transform hover:scale-105 duration-300">
                        <Link to="/" className="relative block">
                            <div className="absolute -inset-4 bg-emerald-500/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <img src={logo} alt="Agrigros" className="h-20 lg:h-16 w-auto relative" />
                        </Link>
                    </div>

                    <div className="max-w-sm mx-auto w-full">
                        <div className="mb-12 text-center lg:text-right space-y-3">
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Ravi de vous revoir</h2>
                            <p className="text-slate-500 font-medium text-lg text-right">Entrez vos identifiants pour continuer.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            {error && (
                                <div className="bg-rose-50 border border-rose-100 text-rose-600 px-6 py-4 rounded-2xl text-sm flex items-center gap-4 animate-shake shadow-sm">
                                    <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center flex-shrink-0">
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <span className="font-bold">{error}</span>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-sm font-black text-slate-700 uppercase tracking-widest px-1 block">Email professionnel</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-all duration-300">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" /></svg>
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pr-14 pl-6 text-slate-900 font-bold placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 outline-none transition-all duration-300 shadow-sm text-right"
                                        placeholder="votre@entreprise.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-sm font-black text-slate-700 uppercase tracking-widest block">Mot de passe</label>
                                    <Link to="#" className="text-xs font-black text-emerald-600 hover:text-emerald-700 transition-colors">Mot de passe oublié ?</Link>
                                </div>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-all duration-300">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pr-14 pl-6 text-slate-900 font-bold placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 outline-none transition-all duration-300 shadow-sm text-right"
                                        placeholder="••••••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-[20px] py-5 font-black text-lg shadow-2xl shadow-slate-200 transition-all duration-300 transform active:scale-[0.98] flex items-center justify-center gap-3 relative group overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></span>
                                <span className="relative z-10 flex items-center gap-3">
                                    {loading ? 'Vérification...' : (
                                        <>
                                            Accéder à la plateforme
                                            <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                        </>
                                    )}
                                </span>
                            </button>

                            <div className="text-center pt-8 border-t border-slate-100/80">
                                <p className="text-slate-500 font-bold">
                                    Nouveau sur Agrigros ?{' '}
                                    <Link to="/register" className="text-emerald-600 font-black hover:text-emerald-700 decoration-2 transition-all">
                                        Créer un compte partenaire
                                    </Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import logo from '../assets/logo.png';

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'BUYER' | 'SELLER'>('BUYER');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            console.log('[Register] Submitting registration for:', email);
            const response = await api.post('/auth/register', { email, password, role });
            console.log('[Register] Success:', response.data);

            // Redirect to verification page
            navigate(`/verify-email?email=${encodeURIComponent(email)}`);
        } catch (err: any) {
            console.error('[Register] Error during registration:', err);
            if (err.response) {
                console.error('[Register] Error response data:', err.response.data);
                console.error('[Register] Error response status:', err.response.status);
                console.error('[Register] Error response headers:', err.response.headers);
            } else if (err.request) {
                console.error('[Register] No response received:', err.request);
            } else {
                console.error('[Register] Error setting up request:', err.message);
            }
            const msg = err.response?.data?.message || 'Échec de l\'enregistrement / Registration failed';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] relative overflow-hidden font-inter">
            {/* Premium Background Elements */}
            <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] bg-emerald-200/40 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] bg-blue-200/30 rounded-full blur-[120px] animate-pulse delay-700"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-[0.03] pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>

            <div className="w-full max-w-[1150px] grid lg:grid-cols-2 bg-white rounded-[48px] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden border border-white/20 relative z-10 backdrop-blur-sm">

                {/* Visual Side */}
                <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 relative h-full">
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] mix-blend-overlay opacity-40 object-cover scale-105 transition-transform duration-[10s] hover:scale-100"></div>

                    <div className="relative z-10 bg-white/5 backdrop-blur-md p-10 rounded-[32px] border border-white/10 shadow-2xl">
                        <h1 className="text-5xl font-black text-white leading-[1.1] mb-8 tracking-tight">
                            Rejoignez le réseau <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-xl">mondial</span> agricole.
                        </h1>
                        <p className="text-xl text-slate-300 max-w-sm leading-relaxed font-medium">
                            Découvrez une nouvelle façon plus intelligente d'échanger vos produits agricoles.
                        </p>
                    </div>

                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-5 bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 transition-all hover:bg-white/10">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" /></svg>
                            </div>
                            <div>
                                <h3 className="text-white font-black uppercase tracking-wider text-xs">Vérification instantanée</h3>
                                <p className="text-slate-400 text-sm">Gérez vos produits en toute sécurité et confiance.</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 bg-white/5 backdrop-blur-md p-5 rounded-2xl border border-white/10 transition-all hover:bg-white/10">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                            </div>
                            <div>
                                <h3 className="text-white font-black uppercase tracking-wider text-xs">Accès illimité</h3>
                                <p className="text-slate-400 text-sm">Des milliers de partenaires commerciaux vous attendent.</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Side */}
                <div className="p-10 md:p-14 flex flex-col justify-center bg-white/80 backdrop-blur-xl relative">
                    {/* Logo Section */}
                    <div className="flex justify-center lg:justify-end mb-10 transform transition-transform hover:scale-105 duration-300">
                        <Link to="/" className="relative block">
                            <img src={logo} alt="Agrigros" className="h-16 lg:h-14 w-auto relative" />
                        </Link>
                    </div>

                    <div className="max-w-sm mx-auto w-full">
                        <div className="mb-8 text-center lg:text-right space-y-2">
                            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Créer un compte</h2>
                            <p className="text-slate-500 font-medium text-lg text-right">Choisissez votre profil partenaire.</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-rose-50 border border-rose-100 text-rose-600 px-6 py-4 rounded-2xl text-sm flex items-center gap-4 animate-shake shadow-sm">
                                    <span className="font-bold">{error}</span>
                                </div>
                            )}

                            <div className="space-y-3">
                                <label className="text-sm font-black text-slate-700 uppercase tracking-widest px-1 block">Je souhaite...</label>
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        type="button"
                                        onClick={() => setRole('BUYER')}
                                        className={`p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 relative group ${role === 'BUYER'
                                            ? 'border-emerald-500 bg-emerald-50 shadow-xl shadow-emerald-500/10'
                                            : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                                            }`}
                                    >
                                        <div className={`text-3xl transition-transform duration-300 ${role === 'BUYER' ? 'scale-125' : 'group-hover:scale-110'}`}>🛒</div>
                                        <div className={`font-black text-xs uppercase tracking-[0.15em] transition-colors ${role === 'BUYER' ? 'text-emerald-700' : 'text-slate-500'}`}>Acheter</div>
                                        {role === 'BUYER' && <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setRole('SELLER')}
                                        className={`p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 relative group ${role === 'SELLER'
                                            ? 'border-emerald-500 bg-emerald-50 shadow-xl shadow-emerald-500/10'
                                            : 'border-slate-50 bg-slate-50 hover:border-slate-200'
                                            }`}
                                    >
                                        <div className={`text-3xl transition-transform duration-300 ${role === 'SELLER' ? 'scale-125' : 'group-hover:scale-110'}`}>👨‍🌾</div>
                                        <div className={`font-black text-xs uppercase tracking-[0.15em] transition-colors ${role === 'SELLER' ? 'text-emerald-700' : 'text-slate-500'}`}>Vendre</div>
                                        {role === 'SELLER' && <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-black text-slate-700 uppercase tracking-widest px-1 block">Email professionnel</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-all">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" /></svg>
                                    </div>
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pr-14 pl-6 text-slate-900 font-bold focus:bg-white focus:border-emerald-500 outline-none transition-all shadow-sm text-right"
                                        placeholder="votre@entreprise.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-black text-slate-700 uppercase tracking-widest px-1 block">Mot de passe</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 right-0 pr-6 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-all">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    </div>
                                    <input
                                        type="password"
                                        required
                                        className="w-full bg-slate-50 border-2 border-slate-50 rounded-2xl py-4 pr-14 pl-6 text-slate-900 font-bold focus:bg-white focus:border-emerald-500 outline-none transition-all shadow-sm text-right"
                                        placeholder="8 caractères minimum"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            </div>


                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-[20px] py-5 font-black text-lg shadow-2xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-3 relative group overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-emerald-500 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></span>
                                <span className="relative z-10 flex items-center gap-3">
                                    {loading ? 'Création en cours...' : (
                                        <>
                                            Créer mon compte partenaire
                                            <svg className="w-6 h-6 group-hover:-translate-x-1 transition-transform rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                        </>
                                    )}
                                </span>
                            </button>

                            <div className="text-center pt-6 border-t border-slate-100">
                                <p className="text-slate-500 font-bold text-sm">
                                    Vous avez déjà un compte ?{' '}
                                    <Link to="/login" className="text-emerald-600 font-black hover:text-emerald-700 transition-all">
                                        Se connecter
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

import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import logo from '../assets/logo.png';

export default function EmailVerification() {
    const [searchParams] = useSearchParams();
    const email = searchParams.get('email') || '';
    const [code, setCode] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (index: number, value: string) => {
        if (!/^\d*$/.test(value)) return;
        const newCode = [...code];
        newCode[index] = value.slice(-1);
        setCode(newCode);

        // Auto-focus next input
        if (value && index < 5) {
            const nextInput = document.getElementById(`code-${index + 1}`);
            nextInput?.focus();
        }
    };

    const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !code[index] && index > 0) {
            const prevInput = document.getElementById(`code-${index - 1}`);
            prevInput?.focus();
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const verificationCode = code.join('');
        if (verificationCode.length !== 6) {
            setError('Please enter all 6 digits');
            return;
        }

        setLoading(true);
        setError('');
        try {
            await api.post('/auth/verify', { email, code: verificationCode });
            navigate('/login?verified=true');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Verification failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#f8fafc] relative overflow-hidden font-inter">
            <div className="absolute top-[-15%] right-[-10%] w-[500px] h-[500px] bg-emerald-200/40 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] bg-blue-200/30 rounded-full blur-[120px] animate-pulse delay-700"></div>

            <div className="w-full max-w-md bg-white rounded-[40px] shadow-2xl p-10 border border-white/20 relative z-10 backdrop-blur-sm text-center">
                <div className="mb-8">
                    <img src={logo} alt="Agrigros" className="h-12 mx-auto mb-6" />
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Vérifiez votre email</h2>
                    <p className="text-slate-500 font-medium">Nous avons envoyé un code à <br /><span className="text-slate-900 font-bold">{email}</span></p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {error && (
                        <div className="bg-rose-50 border border-rose-100 text-rose-600 px-4 py-3 rounded-2xl text-sm font-bold animate-shake">
                            {error}
                        </div>
                    )}

                    <div className="flex justify-between gap-2">
                        {code.map((digit, index) => (
                            <input
                                key={index}
                                id={`code-${index}`}
                                type="text"
                                maxLength={1}
                                value={digit}
                                onChange={(e) => handleChange(index, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(index, e)}
                                className="w-12 h-14 text-center text-2xl font-black text-slate-900 bg-slate-50 border-2 border-slate-50 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all shadow-sm"
                            />
                        ))}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white rounded-2xl py-4 font-black text-lg shadow-xl transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        {loading ? 'Vérification...' : 'Vérifier le compte'}
                    </button>

                    <p className="text-slate-400 text-sm font-medium">
                        Vous n'avez pas reçu le code ? <br />
                        <button type="button" className="text-emerald-600 font-bold hover:underline mt-1">Renvoyer le code</button>
                    </p>
                </form>
            </div>
        </div>
    );
}

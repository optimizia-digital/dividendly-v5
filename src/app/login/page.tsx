'use client';

import { createClient } from '@/utils/supabase/client';
import { useState } from 'react';

export default function LoginPage() {
    const [loading, setLoading] = useState(false);

    const handleGoogleLogin = async () => {
        setLoading(true);
        const supabase = createClient();
        await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        });
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-[#1A202C] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#2D3748] rounded-2xl shadow-xl border border-[#4A5568] p-8 text-center">
                <div className="flex justify-center mb-6">
                    <img
                        src="https://i.postimg.cc/nrDZvy9Q/1930x540.png"
                        alt="Dividendly Logo"
                        className="h-10 w-auto object-contain"
                    />
                </div>
                <h1 className="text-2xl font-bold text-white mb-2">Bienvenido de nuevo</h1>
                <p className="text-gray-400 mb-8">
                    Inicia sesión para gestionar tu cartera de dividendos en cualquier dispositivo.
                </p>

                <button
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full bg-white text-gray-900 border border-gray-300 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? (
                        <div className="h-5 w-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
                    ) : (
                        <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                    )}
                    <span>Continuar con Google</span>
                </button>

                <p className="mt-6 text-xs text-gray-500">
                    Al continuar, aceptas nuestros Términos de Servicio y Política de Privacidad.
                </p>
            </div>
        </div>
    );
}

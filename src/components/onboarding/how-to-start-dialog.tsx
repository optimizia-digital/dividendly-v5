'use client';

import { usePortfolio } from '@/lib/portfolio-context';
import { X, TrendingUp, PlusCircle, Trophy } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';

interface Props {
    open: boolean;
    onClose: () => void;
    onGoToAcademy: () => void;
}

export default function HowToStartDialog({ open, onClose, onGoToAcademy }: Props) {
    const { theme } = usePortfolio();
    const isDark = theme === 'dark';

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    if (!open || !mounted) return null;

    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-start md:items-center justify-center p-4 dialog-overlay overflow-y-auto pt-10 md:pt-4" onClick={onClose}>
            <div
                className={`w-full max-w-3xl rounded-2xl shadow-2xl border animate-slideUp relative my-auto ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'}`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] bg-clip-text text-transparent">
                        Bienvenido al Método Dividendly
                    </h2>
                    <button onClick={onClose} className={`p-1 rounded-lg transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'}`}>
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto">
                    <div className="grid gap-6 md:grid-cols-3 mb-8">
                        {/* Step 1 */}
                        <div className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] ${isDark ? 'bg-[#1A202C]/50 border-[#4A5568]' : 'bg-gray-50 border-gray-100'}`}>
                            <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center mb-4">
                                <TrendingUp size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-2">1. Compara Acciones</h3>
                            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Usa el buscador para analizar cualquier empresa. Nuestro algoritmo evalúa objetivamente <strong>Dividendo, Sector, Tendencia y Peso</strong>.
                            </p>
                        </div>

                        {/* Step 2 */}
                        <div className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] ${isDark ? 'bg-[#1A202C]/50 border-[#4A5568]' : 'bg-gray-50 border-gray-100'}`}>
                            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center mb-4">
                                <PlusCircle size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-2">2. Crea tu Cartera</h3>
                            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Añade tus acciones. Monitorizaremos tu diversificación y te alertaremos si te desvías de tu estrategia ideal.
                            </p>
                        </div>

                        {/* Step 3 */}
                        <div className={`p-5 rounded-2xl border transition-all hover:scale-[1.02] ${isDark ? 'bg-[#1A202C]/50 border-[#4A5568]' : 'bg-gray-50 border-gray-100'}`}>
                            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                                <Trophy size={24} />
                            </div>
                            <h3 className="font-bold text-lg mb-2">3. Top Inversiones</h3>
                            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                El optimizador te recomienda CADA MES dónde invertir para maximizar rentabilidad y seguridad.
                            </p>
                        </div>
                    </div>

                    {/* Academy CTA */}
                    <div className={`relative p-8 rounded-2xl overflow-hidden text-center group ${isDark ? 'bg-gradient-to-br from-[#2D3748] to-[#1A202C] border border-[#5BCC8A]/30' : 'bg-gradient-to-br from-[#F0FFF4] to-white border border-[#5BCC8A]/20'}`}>
                        <div className="relative z-10 max-w-xl mx-auto">
                            <h3 className="text-2xl font-bold mb-3">
                                ¿Quieres dominar la inversión por dividendos?
                            </h3>
                            <p className={`mb-6 text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                En nuestra <strong>Academy</strong> te formaremos paso a paso con el Método Dividendly. Conviértete en un experto sin esfuerzo.
                            </p>
                            <button
                                onClick={() => { onClose(); onGoToAcademy(); }}
                                className="inline-flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white font-bold rounded-xl text-lg hover:scale-105 transition-all shadow-lg shadow-[#5BCC8A]/25"
                            >
                                Empezar Formación Gratuita
                            </button>
                        </div>

                        {/* Decorative background elements */}
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[#5BCC8A]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#06BCC1]/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}

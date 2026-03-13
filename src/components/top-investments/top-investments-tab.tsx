'use client';
// ============================================================
// Top Investments Tab - "Top Inversiones"
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { RISK_PROFILES } from '@/lib/mock-data';
import { scoreStocks } from '@/lib/scoring';
import { Stock, CorrectionFactors } from '@/lib/types';
import { Shield, Scale, TrendingUp, Coins, HelpCircle, X, Info, PieChart, Layers } from 'lucide-react';
import { useState, useMemo } from 'react';
import {
    RadarChart, PolarGrid, PolarAngleAxis, Radar,
    ResponsiveContainer, Tooltip as RechartsTooltip,
} from 'recharts';

const PROFILE_ICONS: Record<string, React.ElementType> = {
    Shield, Scale, TrendingUp, Coins,
};

export default function TopInvestmentsTab() {
    const { enrichedStocks, marketData, factors, setFactors, activeProfile, setActiveProfile, theme, setAnalysisStock } = usePortfolio();
    const isDark = theme === 'dark';
    const [showHelp, setShowHelp] = useState(false);

    // Build full stock list: one entry per ticker (no duplicates)
    // User's portfolio stocks take priority, remaining market stocks fill gaps
    const allStocks: Stock[] = useMemo(() => {
        const stockMap = new Map<string, Stock>();
        // Add enriched portfolio stocks first (they have user's shares/price data)
        enrichedStocks.forEach(s => {
            stockMap.set(s.ticker, s);
        });
        // Add remaining market stocks that aren't already in portfolio
        marketData.forEach(m => {
            if (!stockMap.has(m.ticker)) {
                stockMap.set(m.ticker, {
                    ...m,
                    currentPrice: m.price,
                    shares: 0,
                    purchasePrice: m.price,
                    currency: 'EUR' as const,
                });
            }
        });
        return Array.from(stockMap.values());
    }, [enrichedStocks, marketData]);

    const scoredStocks = useMemo(() => scoreStocks(allStocks, factors), [allStocks, factors]);

    const radarData = [
        { factor: '% Cartera', value: factors.portfolio },
        { factor: 'Dividendo', value: factors.dividend },
        { factor: 'Sector', value: factors.sector },
        { factor: 'Tendencia', value: factors.trend },
    ];

    const handleProfileSelect = (profileName: string) => {
        const profile = RISK_PROFILES.find(p => p.name === profileName);
        if (profile) {
            setFactors(profile.factors);
            setActiveProfile(profileName);
        }
    };

    const handleFactorChange = (key: keyof CorrectionFactors, value: number) => {
        setFactors({ ...factors, [key]: value });
        setActiveProfile('custom');
    };

    const getScoreColor = (score: number) => {
        if (score >= 75) return 'score-excellent';
        if (score >= 55) return 'score-good';
        if (score >= 35) return 'score-normal';
        return 'score-low';
    };

    const getScoreTextColor = (score: number) => {
        if (score >= 75) return 'text-[#5BCC8A]';
        if (score >= 55) return 'text-[#06BCC1]';
        if (score >= 35) return 'text-[#FFE66D]';
        return 'text-[#FF6B6B]';
    };

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Optimizer Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold">Optimizador de Cartera</h2>
                    <p className={`text-sm mt-1 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Ajusta tu estrategia y descubre las mejores opciones de inversión
                    </p>
                </div>
                <button
                    onClick={() => setShowHelp(true)}
                    className={`p-2 rounded-xl transition-colors ${isDark ? 'hover:bg-[#4A5568] text-[#A0AEC0]' : 'hover:bg-[#E2E8F0] text-[#718096]'
                        }`}
                    title="Ayuda"
                >
                    <HelpCircle size={22} />
                </button>
            </div>

            {/* Profile Buttons + Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Profiles + Sliders */}
                <div className={`lg:col-span-2 p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    {/* Profile buttons */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
                        {RISK_PROFILES.map(profile => {
                            const Icon = PROFILE_ICONS[profile.icon] || Shield;
                            const isActive = activeProfile === profile.name;
                            return (
                                <button
                                    key={profile.name}
                                    onClick={() => handleProfileSelect(profile.name)}
                                    className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all text-sm font-medium ${isActive
                                        ? 'bg-gradient-to-br from-[#5BCC8A]/20 to-[#06BCC1]/20 border-2 border-[#5BCC8A] text-[#5BCC8A]'
                                        : isDark
                                            ? 'bg-[#1A202C] border border-[#4A5568] hover:border-[#5BCC8A]/50'
                                            : 'bg-[#F7FAFC] border border-[#E2E8F0] hover:border-[#5BCC8A]/50'
                                        }`}
                                >
                                    <Icon size={20} />
                                    <span>{profile.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Sliders */}
                    <div className="space-y-4">
                        {([
                            { key: 'portfolio' as const, label: '% Cartera', desc: 'Equilibrio de peso en cartera' },
                            { key: 'dividend' as const, label: 'Dividendo', desc: 'Rentabilidad por dividendo' },
                            { key: 'sector' as const, label: 'Sector', desc: 'Diversificación sectorial' },
                            { key: 'trend' as const, label: 'Tendencia', desc: 'Oportunidad de compra por caída' },
                        ]).map(item => (
                            <div key={item.key}>
                                <div className="flex justify-between items-center mb-1.5">
                                    <div>
                                        <span className="text-sm font-medium">{item.label}</span>
                                        <span className={`text-xs ml-2 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{item.desc}</span>
                                    </div>
                                    <span className="text-sm font-bold text-[#5BCC8A] w-8 text-right">{factors[item.key]}</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="10"
                                    value={factors[item.key]}
                                    onChange={e => handleFactorChange(item.key, Number(e.target.value))}
                                    className="w-full cursor-pointer"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Radar Chart */}
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <h3 className="text-sm font-semibold mb-3">Radar de Estrategia</h3>
                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={radarData}>
                                <PolarGrid stroke={isDark ? '#4A5568' : '#E2E8F0'} />
                                <PolarAngleAxis
                                    dataKey="factor"
                                    tick={{ fill: isDark ? '#A0AEC0' : '#718096', fontSize: 11 }}
                                />
                                <Radar
                                    dataKey="value"
                                    stroke="#5BCC8A"
                                    fill="#5BCC8A"
                                    fillOpacity={0.2}
                                    strokeWidth={2}
                                />
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: isDark ? '#1A202C' : '#FFFFFF',
                                        border: `1px solid ${isDark ? '#4A5568' : '#E2E8F0'}`,
                                        borderRadius: '8px',
                                        fontSize: '12px',
                                    }}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-3 text-center">
                        <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                            Perfil: <span className="font-semibold text-[#5BCC8A]">
                                {activeProfile === 'custom' ? 'Personalizado' : RISK_PROFILES.find(p => p.name === activeProfile)?.label}
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Scored Stock Table */}
            <div className={`rounded-2xl border overflow-hidden transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                }`}>
                <div className="p-4 border-b" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <h3 className="font-semibold">Top Inversiones del Método Dividendly</h3>
                    <p className={`text-xs mt-1 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        {scoredStocks.length} acciones analizadas · Ordenadas por puntuación final
                    </p>
                </div>

                {/* Table header */}
                <div className={`hidden md:grid gap-4 px-4 py-3 text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-[#A0AEC0] bg-[#1A202C]/50' : 'text-[#718096] bg-[#F7FAFC]'
                    }`} style={{ gridTemplateColumns: '2fr 2.5fr 1fr 1fr 1fr 1fr' }}>
                    <div>Ticker</div>
                    <div>Puntuación</div>
                    <div className="flex items-center justify-center gap-1"><PieChart size={13} className="text-[#5BCC8A]" /> % Cartera</div>
                    <div className="flex items-center justify-center gap-1"><Coins size={13} className="text-[#5BCC8A]" /> Dividendo</div>
                    <div className="flex items-center justify-center gap-1"><Layers size={13} className="text-[#5BCC8A]" /> Sector</div>
                    <div className="flex items-center justify-center gap-1"><TrendingUp size={13} className="text-[#5BCC8A]" /> Tendencia</div>
                </div>

                {scoredStocks.slice(0, 15).map((stock, index) => {
                    const isInPortfolio = enrichedStocks.some(s => s.ticker === stock.ticker);
                    return (
                        <div
                            key={stock.ticker}
                            className={`px-4 py-3 border-b cursor-pointer transition-colors ${isDark ? 'border-[#4A5568] hover:bg-[#374151]/50' : 'border-[#E2E8F0] hover:bg-[#F7FAFC]'
                                }`}
                            onClick={() => setAnalysisStock(stock)}
                        >
                            {/* Mobile */}
                            <div className="md:hidden">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={stock.logoUrl}
                                            alt={stock.ticker}
                                            className="w-7 h-7 rounded-full bg-white/10"
                                            onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=28`; }}
                                        />
                                        <div>
                                            <span className="font-semibold text-sm">{stock.ticker}</span>
                                            {isInPortfolio && <span className="ml-1.5 text-xs text-[#06BCC1]">●</span>}
                                        </div>
                                    </div>
                                    <span className={`text-lg font-bold ${getScoreTextColor(stock.finalScore)}`}>
                                        {stock.finalScore}
                                    </span>
                                </div>
                                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: isDark ? '#1A202C' : '#E2E8F0' }}>
                                    <div className={`h-full rounded-full ${getScoreColor(stock.finalScore)}`} style={{ width: `${stock.finalScore}%` }} />
                                </div>
                            </div>

                            {/* Desktop */}
                            <div className="hidden md:grid gap-4 items-center" style={{ gridTemplateColumns: '2fr 2.5fr 1fr 1fr 1fr 1fr' }}>
                                <div className="flex items-center gap-3">
                                    <img
                                        src={stock.logoUrl}
                                        alt={stock.ticker}
                                        className="w-7 h-7 rounded-full bg-white/10"
                                        onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=28`; }}
                                    />
                                    <div>
                                        <span className="font-semibold text-sm">{stock.ticker}</span>
                                        <span className={`text-xs ml-1.5 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{stock.name}</span>
                                        {isInPortfolio && <span className="ml-1.5 text-xs text-[#06BCC1]">● En cartera</span>}
                                    </div>
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: isDark ? '#1A202C' : '#E2E8F0' }}>
                                            <div className={`h-full rounded-full transition-all ${getScoreColor(stock.finalScore)}`} style={{ width: `${stock.finalScore}%` }} />
                                        </div>
                                        <span className={`text-sm font-bold w-10 text-right ${getScoreTextColor(stock.finalScore)}`}>
                                            {stock.finalScore}
                                        </span>
                                    </div>
                                </div>
                                <div className="text-center text-sm">{stock.portfolioScore}</div>
                                <div className="text-center text-sm">{stock.dividendFinalScore}</div>
                                <div className="text-center text-sm">{stock.sectorScore}</div>
                                <div className="text-center text-sm">{stock.trendFinalScore}</div>
                            </div>
                        </div>
                    );
                })}

                {scoredStocks.length > 15 && (
                    <div className={`p-4 text-center text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Mostrando las 15 mejores opciones de {scoredStocks.length} acciones analizadas
                    </div>
                )}
            </div>

            {/* Help Dialog */}
            {showHelp && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 dialog-overlay" onClick={() => setShowHelp(false)}>
                    <div
                        className={`w-full max-w-lg rounded-2xl shadow-2xl border animate-slideUp max-h-[80vh] overflow-y-auto ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                            }`}
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-5 border-b sticky top-0 z-10" style={{
                            borderColor: isDark ? '#4A5568' : '#E2E8F0',
                            backgroundColor: isDark ? '#2D3748' : '#FFFFFF',
                        }}>
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <Info size={20} className="text-[#5BCC8A]" />
                                Cómo funciona el optimizador
                            </h2>
                            <button onClick={() => setShowHelp(false)} className={`p-1 rounded-lg ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'}`}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-5 space-y-5">
                            <div>
                                <h3 className="font-bold mb-2">Perfiles de inversión</h3>
                                {RISK_PROFILES.map(p => (
                                    <div key={p.name} className={`p-3 rounded-xl mb-2 ${isDark ? 'bg-[#1A202C]' : 'bg-[#F7FAFC]'}`}>
                                        <p className="font-semibold text-sm text-[#5BCC8A]">{p.label}</p>
                                        <p className={`text-sm mt-1 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{p.description}</p>
                                    </div>
                                ))}
                            </div>
                            <div>
                                <h3 className="font-bold mb-2">Factores de corrección</h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-sm font-semibold">% Cartera</p>
                                        <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                            Penaliza las empresas que ya tienen demasiado peso en tu cartera y favorece las que están infraponderadas, buscando equilibrio.
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Dividendo</p>
                                        <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                            Puntúa la rentabilidad por dividendo: cuánto dinero ganas por cada euro invertido en cada empresa.
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Sector</p>
                                        <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                            Fomenta la diversificación sectorial para que no concentres el riesgo en un solo tipo de industria.
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">Tendencia</p>
                                        <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                            Valora la oportunidad de compra: las empresas que más han caído puntúan mejor, ya que se pueden comprar a un precio más bajo y atractivo.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

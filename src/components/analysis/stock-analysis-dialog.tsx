'use client';
// ============================================================
// Stock Analysis Dialog (Diálogo de Análisis Detallado)
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { formatCurrency } from '@/lib/utils';
import { X, ExternalLink, TrendingUp, DollarSign, Briefcase, BarChart3 } from 'lucide-react';
import {
    RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis,
} from 'recharts';

export default function StockAnalysisDialog() {
    const { analysisStock, setAnalysisStock, theme } = usePortfolio();
    const isDark = theme === 'dark';

    if (!analysisStock) return null;

    const stock = analysisStock;
    const overallScore = Math.round(
        (stock.dividendScore + stock.trendScore + 65 + 70) / 4
    );

    const momentColors: Record<string, string> = {
        'Bajo': '#FF6B6B',
        'Regular': '#FB923C',
        'Normal': '#FFE66D',
        'Bueno': '#5BCC8A',
        'Excelente': '#06BCC1',
    };

    const momentValues: Record<string, number> = {
        'Bajo': 20,
        'Regular': 40,
        'Normal': 60,
        'Bueno': 80,
        'Excelente': 95,
    };

    const scores = [
        { name: 'Dividendo', value: stock.dividendScore, color: '#5BCC8A', icon: DollarSign },
        { name: 'Peso', value: 65, color: '#06BCC1', icon: Briefcase },
        { name: 'Sector', value: 70, color: '#A78BFA', icon: BarChart3 },
        { name: 'Tendencia', value: stock.trendScore, color: '#FFE66D', icon: TrendingUp },
    ];

    const RadialScore = ({ value, color, size = 80 }: { value: number; color: string; size?: number }) => (
        <div style={{ width: size, height: size }}>
            <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                    cx="50%"
                    cy="50%"
                    innerRadius="70%"
                    outerRadius="100%"
                    startAngle={90}
                    endAngle={-270}
                    data={[{ value, fill: color }]}
                >
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar
                        dataKey="value"
                        cornerRadius={10}
                        background={{ fill: isDark ? '#1A202C' : '#E2E8F0' }}
                    />
                </RadialBarChart>
            </ResponsiveContainer>
        </div>
    );

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 dialog-overlay" onClick={() => setAnalysisStock(null)}>
            <div
                className={`w-full max-w-2xl rounded-2xl shadow-2xl border animate-slideUp max-h-[90vh] overflow-y-auto ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                    }`}
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b sticky top-0 z-10" style={{
                    borderColor: isDark ? '#4A5568' : '#E2E8F0',
                    backgroundColor: isDark ? '#2D3748' : '#FFFFFF',
                }}>
                    <div className="flex items-center gap-3">
                        <img
                            src={stock.logoUrl}
                            alt={stock.ticker}
                            className="w-10 h-10 rounded-full bg-white/10"
                            onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=40`; }}
                        />
                        <div>
                            <h2 className="text-lg font-bold">{stock.name}</h2>
                            <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                {stock.ticker} · {stock.sector} · {stock.market}
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setAnalysisStock(null)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'}`}>
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    {/* Overall Score Bar */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium">Puntuación General</span>
                            <span className="text-xl font-bold text-[#5BCC8A]">{overallScore}/100</span>
                        </div>
                        <div className="w-full h-3 rounded-full overflow-hidden" style={{ backgroundColor: isDark ? '#1A202C' : '#E2E8F0' }}>
                            <div
                                className="h-full rounded-full bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] transition-all"
                                style={{ width: `${overallScore}%` }}
                            />
                        </div>
                    </div>

                    {/* Individual Scores - Radial Charts */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {scores.map(score => {
                            const Icon = score.icon;
                            return (
                                <div key={score.name} className="flex flex-col items-center">
                                    <div className="relative">
                                        <RadialScore value={score.value} color={score.color} />
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <span className="text-sm font-bold">{score.value}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        <Icon size={12} style={{ color: score.color }} />
                                        <span className="text-xs font-medium">{score.name}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Company Description */}
                    <div className={`p-4 rounded-xl ${isDark ? 'bg-[#1A202C]' : 'bg-[#F7FAFC]'}`}>
                        <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                            <Briefcase size={14} className="text-[#5BCC8A]" />
                            Sobre la empresa
                        </h3>
                        <p className={`text-sm leading-relaxed ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                            {stock.companyDescription}
                        </p>
                    </div>

                    {/* Sector Description */}
                    <div className={`p-4 rounded-xl ${isDark ? 'bg-[#1A202C]' : 'bg-[#F7FAFC]'}`}>
                        <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                            <BarChart3 size={14} className="text-[#06BCC1]" />
                            Contexto sectorial
                        </h3>
                        <p className={`text-sm leading-relaxed ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                            {stock.sectorDescription}
                        </p>
                    </div>

                    {/* Purchase Moment */}
                    <div className={`p-4 rounded-xl ${isDark ? 'bg-[#1A202C]' : 'bg-[#F7FAFC]'}`}>
                        <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                            <TrendingUp size={14} className="text-[#A78BFA]" />
                            Momento de compra
                        </h3>
                        <p className={`text-sm leading-relaxed mb-3 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                            {stock.purchaseMoment}
                        </p>

                        {/* Gauge */}
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <div className="flex justify-between mb-1">
                                    <span className="text-[10px] text-[#FF6B6B]">Bajo</span>
                                    <span className="text-[10px] text-[#FB923C]">Regular</span>
                                    <span className="text-[10px] text-[#FFE66D]">Normal</span>
                                    <span className="text-[10px] text-[#5BCC8A]">Bueno</span>
                                    <span className="text-[10px] text-[#06BCC1]">Excelente</span>
                                </div>
                                <div className="w-full h-3 rounded-full overflow-hidden flex">
                                    <div className="h-full flex-1 bg-[#FF6B6B]" />
                                    <div className="h-full flex-1 bg-[#FB923C]" />
                                    <div className="h-full flex-1 bg-[#FFE66D]" />
                                    <div className="h-full flex-1 bg-[#5BCC8A]" />
                                    <div className="h-full flex-1 bg-[#06BCC1]" />
                                </div>
                                <div className="relative mt-1">
                                    <div
                                        className="absolute -top-3 w-3 h-3 bg-white rounded-full border-2 shadow-lg transform -translate-x-1/2"
                                        style={{
                                            left: `${momentValues[stock.investmentMoment] || 50}%`,
                                            borderColor: momentColors[stock.investmentMoment] || '#5BCC8A',
                                        }}
                                    />
                                </div>
                            </div>
                            <span
                                className="text-sm font-bold px-3 py-1 rounded-lg"
                                style={{
                                    color: momentColors[stock.investmentMoment],
                                    backgroundColor: `${momentColors[stock.investmentMoment]}20`,
                                }}
                            >
                                {stock.investmentMoment}
                            </span>
                        </div>
                    </div>

                    {/* Price Info */}
                    <div className="flex items-center justify-between">
                        <div>
                            <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Precio actual</p>
                            <p className="text-xl font-bold">{formatCurrency(stock.currentPrice)}</p>
                        </div>
                        <a
                            href={stock.investingUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white font-semibold rounded-xl hover:scale-105 transition-transform shadow-lg text-sm"
                        >
                            <ExternalLink size={16} />
                            Más información
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}

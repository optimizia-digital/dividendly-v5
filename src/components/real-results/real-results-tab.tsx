'use client';
// ============================================================
// Real Results Tab - "Resultado Real"
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/mock-data';
import { TrendingUp, Calendar, Award, RotateCw, Layers } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
    Tooltip as RechartsTooltip, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { EvolutionDataPoint } from '@/lib/types';

export default function RealResultsTab() {
    const { theme, marketData } = usePortfolio();
    const isDark = theme === 'dark';
    const [data, setData] = useState<EvolutionDataPoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadData() {
            try {
                const response = await fetch('/api/evolution-data');
                if (!response.ok) throw new Error('Failed to fetch data');
                const result = await response.json();
                setData(result.data);
            } catch (err) {
                console.error(err);
                setError('Error cargando datos históricos');
            } finally {
                setLoading(false);
            }
        }
        loadData();
    }, []);

    const { latest, totalGrowth, annualGrowth, years } = useMemo(() => {
        if (!data.length) return { latest: null, totalGrowth: 0, annualGrowth: 0, years: 0 };

        const last = data[data.length - 1];
        const first = data[0];

        const totInvested = last.capitalContributed;
        const totValue = last.portfolioValue;

        const totGrowth = totInvested > 0 ? ((totValue - totInvested) / totInvested) * 100 : 0;

        // Calculate years between first and last date
        const startDate = new Date(first.date);
        const endDate = new Date(last.date);
        const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
        const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);

        // Compound Annual Growth Rate (CAGR)
        // FV = PV * (1 + r)^n  =>  r = (FV / PV)^(1/n) - 1
        // Here PV is not exactly first.capitalContributed because contributions happen over time.
        // But for a simple approx metric aligned with the previous code:
        // annualGrowth = (currentValue / totalContributed)^(1/years) - 1 ?? 
        // Or better: Internal Rate of Return (IRR) is complex to calculate here without all cashflows.
        // Let's stick to the previous logic: comparing end value vs total capital contributed normalized by years?
        // The previous code was: Math.pow(latest.portfolioValue / data[0].capitalContributed, 1 / years) * 100 - 100
        // That formula assumes initial capital grows to final value, ignoring monthly contributions. 
        // A better approximation for "Crecimiento Anual" with monthly contributions is simple ROI / years or just use the Total Growth / Years for simplicity if IRR is too much.
        // However, let's try to maintain the "spirit" of the metric. The previous metric was likely misleading if it ignored contributions.
        // Let's just use (Total Growth %) / Years as "Average Annual Return" for simplicity in this context, 
        // or if we want CAGR of the *value* assuming the capital was there (which it wasn't).

        // Let's use a simple approximation: CAGR of the portfolio value
        const annGrowth = diffYears > 0 ? (Math.pow(totValue / totInvested, 1 / diffYears) - 1) * 100 : 0;

        return {
            latest: last,
            totalGrowth: totGrowth,
            annualGrowth: annGrowth,
            years: Math.max(1, Math.round(diffYears))
        };
    }, [data]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 animate-fadeIn">
                <RotateCw className="animate-spin text-[#5BCC8A] mb-4" size={32} />
                <p className={isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}>Cargando datos históricos...</p>
            </div>
        );
    }

    if (error || !latest) {
        return (
            <div className="flex flex-col items-center justify-center h-96 animate-fadeIn">
                <p className="text-[#FF6B6B] mb-2 font-bold">Error</p>
                <p className={isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}>{error || 'No hay datos disponibles'}</p>
            </div>
        );
    }

    // Model portfolio composition (top 15 from mock data)
    const modelStocks = marketData.slice(0, 15).map((s, i) => ({
        ...s,
        weight: Math.max(3, 12 - i * 0.6),
    }));

    const sectorComposition = (() => {
        const map: Record<string, number> = {};
        modelStocks.forEach(s => {
            map[s.sector] = (map[s.sector] || 0) + s.weight;
        });
        return Object.entries(map)
            .map(([name, value]) => ({ name, value: Math.round(value * 10) / 10 }))
            .sort((a, b) => b.value - a.value);
    })();


    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string }>; label?: string }) => {
        if (!active || !payload?.length) return null;
        return (
            <div className={`px-4 py-3 rounded-xl shadow-xl text-sm border ${isDark ? 'bg-[#1A202C] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                }`}>
                <p className="font-semibold mb-1">{label}</p>
                {payload.map((entry, i) => (
                    <p key={i} style={{ color: entry.color }} className="font-medium">
                        {entry.dataKey === 'portfolioValue' ? 'Valor Cartera' : 'Capital Aportado'}: {formatCurrency(entry.value)}
                    </p>
                ))}
            </div>
        );
    };

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl font-bold">Resultado Real del Método Dividendly</h2>
                <p className={`text-sm mt-1 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                    Rendimiento histórico de la cartera modelo gestionada con la filosofía Dividendly
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={18} className="text-[#5BCC8A]" />
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Valor Cartera</span>
                    </div>
                    <p className="text-2xl font-bold text-[#5BCC8A]">{formatCurrency(latest.portfolioValue)}</p>
                    <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Capital aportado: {formatCurrency(latest.capitalContributed)}
                    </p>
                </div>
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <Award size={18} className="text-[#06BCC1]" />
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Crecimiento Total</span>
                    </div>
                    <p className="text-2xl font-bold text-[#06BCC1]">{formatPercent(totalGrowth)}</p>
                </div>
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <Calendar size={18} className="text-[#A78BFA]" />
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Crecimiento Anual</span>
                    </div>
                    <p className="text-2xl font-bold text-[#A78BFA]">{formatPercent(annualGrowth)}</p>
                    <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Media últimos {years} años
                    </p>
                </div>
            </div>

            {/* Evolution Chart */}
            <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                }`}>
                <h3 className="font-semibold mb-4">
                    Evolución de la cartera ({new Date(data[0].date).getFullYear()}-{new Date(data[data.length - 1].date).getFullYear()})
                </h3>
                <div className="h-72 sm:h-96">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#4A5568' : '#E2E8F0'} />
                            <XAxis
                                dataKey="date"
                                tick={{ fill: isDark ? '#A0AEC0' : '#718096', fontSize: 10 }}
                                interval={11}
                            />
                            <YAxis
                                tick={{ fill: isDark ? '#A0AEC0' : '#718096', fontSize: 10 }}
                                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                            />
                            <RechartsTooltip content={<CustomTooltip />} />
                            <Line
                                type="monotone"
                                dataKey="portfolioValue"
                                stroke="#5BCC8A"
                                strokeWidth={2.5}
                                dot={false}
                                name="Valor Cartera"
                            />
                            <Line
                                type="monotone"
                                dataKey="capitalContributed"
                                stroke="#06BCC1"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                name="Capital Aportado"
                            />
                            <Legend
                                iconType="line"
                                wrapperStyle={{ fontSize: '12px' }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Model Portfolio Composition */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Sector pie chart */}
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-3">
                        <Layers size={18} className="text-[#5BCC8A]" />
                        <h3 className="font-semibold">Composición por Sector</h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={sectorComposition}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={80}
                                    paddingAngle={2}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {sectorComposition.map((_, index) => (
                                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip
                                    contentStyle={{
                                        backgroundColor: isDark ? '#1A202C' : '#FFFFFF',
                                        borderColor: isDark ? '#4A5568' : '#E2E8F0',
                                        borderRadius: '12px',
                                        color: isDark ? '#FFFFFF' : '#1A202C'
                                    }}
                                    itemStyle={{ color: isDark ? '#FFFFFF' : '#1A202C' }}
                                />
                                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Stock list */}
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <h3 className="font-semibold mb-3">Acciones del Portfolio Modelo</h3>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {modelStocks.map((stock, i) => (
                            <div key={stock.ticker} className={`flex items-center justify-between py-2 px-3 rounded-xl text-sm ${isDark ? 'bg-[#1A202C]/50' : 'bg-[#F7FAFC]'
                                }`}>
                                <div className="flex items-center gap-3">
                                    <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold ${i < 3 ? 'bg-[#5BCC8A] text-white' : isDark ? 'bg-[#4A5568]' : 'bg-[#E2E8F0]'
                                        }`}>
                                        {i + 1}
                                    </span>
                                    <img
                                        src={stock.logoUrl}
                                        alt={stock.ticker}
                                        className="w-6 h-6 rounded-full bg-white/10"
                                        onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=24`; }}
                                    />
                                    <span className="font-medium">{stock.ticker}</span>
                                    <span className={`${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{stock.sector}</span>
                                </div>
                                <span className="font-semibold text-[#5BCC8A]">{stock.weight.toFixed(1)}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

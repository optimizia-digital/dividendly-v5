'use client';
// ============================================================
// Simulator Tab - "Simulador"
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { formatCurrency } from '@/lib/utils';
import { calculateCompoundInterest } from '@/lib/scoring';
import { Calculator, Target, Wallet, TrendingUp, Sparkles } from 'lucide-react';
import { useState, useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
    Tooltip as RechartsTooltip, Legend, Area, AreaChart,
} from 'recharts';

export default function SimulatorTab() {
    const { theme } = usePortfolio();
    const isDark = theme === 'dark';

    const [initialCapital, setInitialCapital] = useState(1000);
    const [monthlyContribution, setMonthlyContribution] = useState(200);
    const [annualRate, setAnnualRate] = useState(8);
    const [years, setYears] = useState(20);
    const [financialGoal, setFinancialGoal] = useState<number | ''>('');

    const results = useMemo(
        () => calculateCompoundInterest(initialCapital, monthlyContribution, annualRate, years),
        [initialCapital, monthlyContribution, annualRate, years]
    );

    const final = results[results.length - 1];
    const totalContributed = final.capitalContributed;
    const accumulatedValue = final.futureValue;
    const profit = accumulatedValue - totalContributed;
    const goalReached = financialGoal ? accumulatedValue >= financialGoal : false;
    const goalYear = financialGoal
        ? results.findIndex(r => r.futureValue >= (financialGoal as number))
        : -1;

    const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; dataKey: string; color: string }>; label?: string }) => {
        if (!active || !payload?.length) return null;
        return (
            <div className={`px-4 py-3 rounded-xl shadow-xl text-sm border ${isDark ? 'bg-[#1A202C] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                }`}>
                <p className="font-semibold mb-1">Año {label}</p>
                {payload.map((entry, i) => (
                    <p key={i} style={{ color: entry.color }} className="font-medium">
                        {entry.dataKey === 'futureValue' ? 'Valor Futuro' : 'Capital Aportado'}: {formatCurrency(entry.value)}
                    </p>
                ))}
            </div>
        );
    };

    const inputClass = `w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none ${isDark
            ? 'bg-[#1A202C] border-[#4A5568] focus:border-[#5BCC8A] text-white'
            : 'bg-[#F7FAFC] border-[#E2E8F0] focus:border-[#5BCC8A] text-[#1A202C]'
        }`;

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Sparkles size={22} className="text-[#5BCC8A]" />
                    Simulador de Interés Compuesto
                </h2>
                <p className={`text-sm mt-1 ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                    Proyecta el crecimiento de tu inversión a largo plazo y descubre el poder del interés compuesto
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Inputs */}
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <h3 className="font-semibold mb-4">Parámetros</h3>
                    <div className="space-y-4">
                        <div>
                            <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                Capital Inicial (€)
                            </label>
                            <input
                                type="number"
                                value={initialCapital}
                                onChange={e => setInitialCapital(Number(e.target.value))}
                                className={inputClass}
                                min="0"
                            />
                        </div>
                        <div>
                            <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                Aportación Mensual (€)
                            </label>
                            <input
                                type="number"
                                value={monthlyContribution}
                                onChange={e => setMonthlyContribution(Number(e.target.value))}
                                className={inputClass}
                                min="0"
                            />
                        </div>
                        <div>
                            <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                Tasa de Interés Anual (%)
                            </label>
                            <input
                                type="number"
                                value={annualRate}
                                onChange={e => setAnnualRate(Number(e.target.value))}
                                className={inputClass}
                                min="0"
                                max="30"
                                step="0.5"
                            />
                        </div>
                        <div>
                            <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                Período (Años)
                            </label>
                            <input
                                type="range"
                                min="1"
                                max="40"
                                value={years}
                                onChange={e => setYears(Number(e.target.value))}
                                className="w-full cursor-pointer"
                            />
                            <div className="flex justify-between mt-1">
                                <span className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>1 año</span>
                                <span className="text-sm font-bold text-[#5BCC8A]">{years} años</span>
                                <span className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>40 años</span>
                            </div>
                        </div>
                        <div>
                            <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                Objetivo Financiero (€, opcional)
                            </label>
                            <input
                                type="number"
                                value={financialGoal}
                                onChange={e => setFinancialGoal(e.target.value ? Number(e.target.value) : '')}
                                placeholder="Ej: 100000"
                                className={inputClass}
                                min="0"
                            />
                        </div>
                    </div>
                </div>

                {/* Results */}
                <div className="lg:col-span-2 space-y-4">
                    {/* Result Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                            }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Wallet size={18} className="text-[#5BCC8A]" />
                                <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Valor Acumulado</span>
                            </div>
                            <p className="text-2xl font-bold text-[#5BCC8A]">{formatCurrency(accumulatedValue)}</p>
                        </div>
                        <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                            }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Calculator size={18} className="text-[#06BCC1]" />
                                <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Total Invertido</span>
                            </div>
                            <p className="text-2xl font-bold">{formatCurrency(totalContributed)}</p>
                        </div>
                        <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                            }`}>
                            <div className="flex items-center gap-2 mb-2">
                                <TrendingUp size={18} className="text-[#A78BFA]" />
                                <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Beneficio</span>
                            </div>
                            <p className="text-2xl font-bold text-[#A78BFA]">{formatCurrency(profit)}</p>
                            <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                × {(accumulatedValue / totalContributed).toFixed(1)} tu inversión
                            </p>
                        </div>
                    </div>

                    {/* Goal Achievement */}
                    {financialGoal && (
                        <div className={`p-4 rounded-2xl border ${goalReached
                                ? 'bg-[#5BCC8A]/10 border-[#5BCC8A]/30'
                                : 'bg-[#FF6B6B]/10 border-[#FF6B6B]/30'
                            }`}>
                            <div className="flex items-center gap-2">
                                <Target size={18} className={goalReached ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'} />
                                <span className="text-sm font-semibold">
                                    {goalReached
                                        ? `🎉 ¡Objetivo de ${formatCurrency(financialGoal as number)} alcanzado en el año ${goalYear}!`
                                        : `Tu objetivo de ${formatCurrency(financialGoal as number)} no se alcanza en ${years} años. Necesitas más tiempo o mayor aportación.`
                                    }
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Projection Chart */}
                    <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                        }`}>
                        <h3 className="font-semibold mb-4">Proyección de crecimiento</h3>
                        <div className="h-72 sm:h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={results}>
                                    <defs>
                                        <linearGradient id="gradientValue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#5BCC8A" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#5BCC8A" stopOpacity={0} />
                                        </linearGradient>
                                        <linearGradient id="gradientCapital" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#06BCC1" stopOpacity={0.2} />
                                            <stop offset="95%" stopColor="#06BCC1" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#4A5568' : '#E2E8F0'} />
                                    <XAxis
                                        dataKey="year"
                                        tick={{ fill: isDark ? '#A0AEC0' : '#718096', fontSize: 11 }}
                                        label={{ value: 'Años', position: 'insideBottom', offset: -5, fill: isDark ? '#A0AEC0' : '#718096', fontSize: 11 }}
                                    />
                                    <YAxis
                                        tick={{ fill: isDark ? '#A0AEC0' : '#718096', fontSize: 10 }}
                                        tickFormatter={(v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)}
                                    />
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    <Area
                                        type="monotone"
                                        dataKey="futureValue"
                                        stroke="#5BCC8A"
                                        strokeWidth={2.5}
                                        fill="url(#gradientValue)"
                                        name="Valor Futuro"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="capitalContributed"
                                        stroke="#06BCC1"
                                        strokeWidth={2}
                                        fill="url(#gradientCapital)"
                                        name="Capital Aportado"
                                    />
                                    <Legend iconType="line" wrapperStyle={{ fontSize: '12px' }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

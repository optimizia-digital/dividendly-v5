'use client';
// ============================================================
// Portfolio Tab - "Mi Cartera"
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { formatCurrency, formatPercent } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/mock-data';
import {
    Wallet, TrendingUp, TrendingDown, Percent, PlusCircle, Upload, RefreshCw,
    ChevronDown, ChevronUp, Search, Edit3, Trash2, BarChart3, ExternalLink,
    Building2, Layers, Globe
} from 'lucide-react';
import { useState, useMemo } from 'react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend
} from 'recharts';
import AddStockDialog from './add-stock-dialog';
import ImportCsvDialog from './import-csv-dialog';

export default function PortfolioTab() {
    const { enrichedStocks, removeStock, theme, setAnalysisStock, marketData } = usePortfolio();
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [showImportDialog, setShowImportDialog] = useState(false);
    const [editingStock, setEditingStock] = useState<string | null>(null);
    const isDark = theme === 'dark';

    // Portfolio calculations
    const stats = useMemo(() => {
        const totalValue = enrichedStocks.reduce((sum, s) => sum + s.shares * s.currentPrice, 0);
        const totalInvested = enrichedStocks.reduce((sum, s) => sum + s.shares * s.purchasePrice, 0);
        const balance = totalValue - totalInvested;
        const balancePercent = totalInvested > 0 ? (balance / totalInvested) * 100 : 0;
        return { totalValue, totalInvested, balance, balancePercent };
    }, [enrichedStocks]);

    // Distribution data
    const companyData = useMemo(() =>
        enrichedStocks.map(s => ({
            name: s.ticker,
            value: Math.round(s.shares * s.currentPrice * 100) / 100,
        })).sort((a, b) => b.value - a.value),
        [enrichedStocks]);

    const sectorData = useMemo(() => {
        const map: Record<string, number> = {};
        enrichedStocks.forEach(s => {
            const value = s.shares * s.currentPrice;
            map[s.sector] = (map[s.sector] || 0) + value;
        });
        return Object.entries(map)
            .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
            .sort((a, b) => b.value - a.value);
    }, [enrichedStocks]);

    const marketDistData = useMemo(() => {
        const map: Record<string, number> = {};
        enrichedStocks.forEach(s => {
            const value = s.shares * s.currentPrice;
            map[s.market] = (map[s.market] || 0) + value;
        });
        return Object.entries(map)
            .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
            .sort((a, b) => b.value - a.value);
    }, [enrichedStocks]);

    const sortedStocks = useMemo(() =>
        [...enrichedStocks].sort((a, b) => a.ticker.localeCompare(b.ticker)),
        [enrichedStocks]);

    // Empty state
    if (enrichedStocks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 px-4 animate-fadeIn text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#5BCC8A]/20 to-[#06BCC1]/20 flex items-center justify-center mb-6">
                    <Wallet size={40} className="text-[#5BCC8A]" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Tu cartera está vacía</h2>
                <p className={`mb-8 max-w-md ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                    Empieza añadiendo acciones del Método Dividendly para recibir análisis y recomendaciones personalizadas.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                    <button
                        onClick={() => setShowAddDialog(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white font-semibold rounded-xl hover:scale-105 transition-transform shadow-lg"
                    >
                        <PlusCircle size={20} /> Añadir Acción
                    </button>
                    <button
                        onClick={() => setShowImportDialog(true)}
                        className={`flex items-center gap-2 px-6 py-3 font-semibold rounded-xl border transition-colors ${isDark
                            ? 'border-[#4A5568] hover:bg-[#4A5568] text-white'
                            : 'border-[#E2E8F0] hover:bg-[#E2E8F0] text-[#1A202C]'
                            }`}
                    >
                        <Upload size={20} /> Importar Cartera
                    </button>
                </div>
                <AddStockDialog open={showAddDialog} onClose={() => setShowAddDialog(false)} />
                <ImportCsvDialog open={showImportDialog} onClose={() => setShowImportDialog(false)} />
            </div>
        );
    }

    const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { fill?: string } }> }) => {
        if (!active || !payload?.length) return null;
        return (
            <div className={`px-3 py-2 rounded-lg shadow-xl text-sm ${isDark ? 'bg-[#1A202C] border border-[#4A5568]' : 'bg-white border border-[#E2E8F0]'
                }`}>
                <p className="font-semibold">{payload[0].name}</p>
                <p className="text-[#5BCC8A]">{formatCurrency(payload[0].value)}</p>
            </div>
        );
    };

    return (
        <div className="animate-fadeIn space-y-6">
            {/* Action buttons */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setShowAddDialog(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white font-semibold rounded-xl hover:scale-105 transition-transform text-sm shadow-lg"
                >
                    <PlusCircle size={16} /> Añadir
                </button>
                <button
                    onClick={() => setShowImportDialog(true)}
                    className={`flex items-center gap-2 px-4 py-2 font-medium rounded-xl border text-sm transition-colors ${isDark ? 'border-[#4A5568] hover:bg-[#4A5568]' : 'border-[#E2E8F0] hover:bg-[#E2E8F0]'
                        }`}
                >
                    <Upload size={16} /> Importar
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <Wallet size={18} className="text-[#5BCC8A]" />
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Valor Total</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</p>
                </div>
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        {stats.balance >= 0 ? <TrendingUp size={18} className="text-[#5BCC8A]" /> : <TrendingDown size={18} className="text-[#FF6B6B]" />}
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Balance</span>
                    </div>
                    <p className={`text-2xl font-bold ${stats.balance >= 0 ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'}`}>
                        {formatCurrency(stats.balance)}
                    </p>
                    <p className={`text-sm ${stats.balancePercent >= 0 ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'}`}>
                        {formatPercent(stats.balancePercent)}
                    </p>
                </div>
                <div className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                    }`}>
                    <div className="flex items-center gap-2 mb-2">
                        <Percent size={18} className="text-[#06BCC1]" />
                        <span className={`text-sm font-medium ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Invertido</span>
                    </div>
                    <p className="text-2xl font-bold">{formatCurrency(stats.totalInvested)}</p>
                    <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        {enrichedStocks.length} acciones
                    </p>
                </div>
            </div>

            {/* Distribution Charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                    { title: 'Por Empresa', data: companyData, showLegend: false, icon: Building2 },
                    { title: 'Por Sector', data: sectorData, showLegend: true, icon: Layers },
                    { title: 'Por Bolsa', data: marketDistData, showLegend: true, icon: Globe },
                ].map((chart, i) => (
                    <div key={i} className={`p-5 rounded-2xl border transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                        }`}>
                        <div className="flex items-center gap-2 mb-3">
                            <chart.icon size={16} className="text-[#5BCC8A]" />
                            <h3 className="text-sm font-semibold">{chart.title}</h3>
                        </div>
                        <div className="h-52">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chart.data}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={40}
                                        outerRadius={70}
                                        paddingAngle={2}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {chart.data.map((_, index) => (
                                            <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip content={<CustomTooltip />} />
                                    {chart.showLegend && (
                                        <Legend
                                            iconType="circle"
                                            iconSize={8}
                                            wrapperStyle={{ fontSize: '11px' }}
                                        />
                                    )}


                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                ))}
            </div>

            {/* Stock Table */}
            <div className={`rounded-2xl border overflow-hidden transition-colors ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0] shadow-sm'
                }`}>
                <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <h3 className="font-semibold">Cartera Dividendly ({enrichedStocks.length})</h3>
                </div>

                {/* Desktop table header */}
                <div className={`hidden md:grid grid-cols-7 gap-4 px-4 py-3 text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-[#A0AEC0] bg-[#1A202C]/50' : 'text-[#718096] bg-[#F7FAFC]'
                    }`}>
                    <div>Ticker</div>
                    <div className="text-right">Acciones</div>
                    <div className="text-right">P. Compra</div>
                    <div className="text-right">P. Actual</div>
                    <div className="text-right">Valor Total</div>
                    <div className="text-right">G/P</div>
                    <div></div>
                </div>

                {sortedStocks.map(stock => {
                    const totalValue = stock.shares * stock.currentPrice;
                    const totalInvested = stock.shares * stock.purchasePrice;
                    const gainLoss = totalValue - totalInvested;
                    const gainLossPercent = totalInvested > 0 ? (gainLoss / totalInvested) * 100 : 0;
                    const isExpanded = expandedRow === stock.ticker;
                    const isPositive = gainLoss >= 0;

                    return (
                        <div key={stock.ticker} className={`border-b last:border-0 transition-colors ${isDark ? 'border-[#4A5568] hover:bg-[#374151]/50' : 'border-[#E2E8F0] hover:bg-[#F7FAFC]'
                            }`}>
                            {/* Main row */}
                            <div
                                className="px-4 py-3 cursor-pointer"
                                onClick={() => setExpandedRow(isExpanded ? null : stock.ticker)}
                            >
                                {/* Mobile layout */}
                                <div className="md:hidden flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={stock.logoUrl}
                                            alt={stock.ticker}
                                            className="w-8 h-8 rounded-full bg-white/10"
                                            onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=32`; }}
                                        />
                                        <div>
                                            <p className="font-semibold text-sm">{stock.ticker}</p>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                                                {stock.shares} acc · {formatCurrency(stock.currentPrice)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right flex items-center gap-2">
                                        <div>
                                            <p className="font-semibold text-sm">{formatCurrency(totalValue)}</p>
                                            <p className={`text-xs font-medium ${isPositive ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'}`}>
                                                {formatPercent(gainLossPercent)}
                                            </p>
                                        </div>
                                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </div>
                                </div>

                                {/* Desktop layout */}
                                <div className="hidden md:grid grid-cols-7 gap-4 items-center">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={stock.logoUrl}
                                            alt={stock.ticker}
                                            className="w-8 h-8 rounded-full bg-white/10"
                                            onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${stock.ticker}&background=5BCC8A&color=fff&size=32`; }}
                                        />
                                        <div>
                                            <p className="font-semibold text-sm">{stock.ticker}</p>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>{stock.name}</p>
                                        </div>
                                    </div>
                                    <p className="text-right text-sm">{stock.shares}</p>
                                    <p className="text-right text-sm">{formatCurrency(stock.purchasePrice)}</p>
                                    <p className="text-right text-sm">{formatCurrency(stock.currentPrice)}</p>
                                    <p className="text-right text-sm font-semibold">{formatCurrency(totalValue)}</p>
                                    <p className={`text-right text-sm font-semibold ${isPositive ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'}`}>
                                        {formatPercent(gainLossPercent)}
                                    </p>
                                    <div className="flex justify-end">
                                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                    </div>
                                </div>
                            </div>

                            {/* Expanded details */}
                            {isExpanded && (
                                <div className={`px-4 pb-4 animate-fadeIn ${isDark ? 'bg-[#1A202C]/30' : 'bg-[#F7FAFC]'}`}>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 pt-2">
                                        <div>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Inversión Total</p>
                                            <p className="text-sm font-semibold">{formatCurrency(totalInvested)}</p>
                                        </div>
                                        <div>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Ganancia/Pérdida</p>
                                            <p className={`text-sm font-semibold ${isPositive ? 'text-[#5BCC8A]' : 'text-[#FF6B6B]'}`}>
                                                {formatCurrency(gainLoss)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Sector</p>
                                            <p className="text-sm font-semibold">{stock.sector}</p>
                                        </div>
                                        <div>
                                            <p className={`text-xs ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Mercado</p>
                                            <p className="text-sm font-semibold">{stock.market}</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setAnalysisStock(stock); }}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5BCC8A]/15 text-[#5BCC8A] rounded-lg text-sm font-medium hover:bg-[#5BCC8A]/25 transition-colors"
                                        >
                                            <Search size={14} /> Analizar
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setEditingStock(stock.ticker); setShowAddDialog(true); }}
                                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${isDark ? 'bg-[#4A5568]/50 hover:bg-[#4A5568]' : 'bg-[#E2E8F0] hover:bg-[#CBD5E0]'
                                                }`}
                                        >
                                            <Edit3 size={14} /> Editar
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); removeStock(stock.ticker); }}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FF6B6B]/15 text-[#FF6B6B] rounded-lg text-sm font-medium hover:bg-[#FF6B6B]/25 transition-colors"
                                        >
                                            <Trash2 size={14} /> Eliminar
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <AddStockDialog
                open={showAddDialog}
                onClose={() => { setShowAddDialog(false); setEditingStock(null); }}
                editTicker={editingStock}
            />
            <ImportCsvDialog open={showImportDialog} onClose={() => setShowImportDialog(false)} />
        </div>
    );
}

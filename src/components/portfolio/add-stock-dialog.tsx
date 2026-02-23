'use client';
// ============================================================
// Add/Edit Stock Dialog
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { PortfolioStock } from '@/lib/types';

interface Props {
    open: boolean;
    onClose: () => void;
    editTicker?: string | null;
}

export default function AddStockDialog({ open, onClose, editTicker }: Props) {
    const { addStock, updateStock, portfolioStocks, marketData, theme } = usePortfolio();
    const isDark = theme === 'dark';

    const existing = editTicker ? portfolioStocks.find(s => s.ticker === editTicker) : null;

    const [ticker, setTicker] = useState('');
    const [shares, setShares] = useState('');
    const [price, setPrice] = useState('');

    const [search, setSearch] = useState('');

    useEffect(() => {
        if (existing) {
            setTicker(existing.ticker);
            setShares(String(existing.shares));
            setPrice(String(existing.purchasePrice));
        } else if (editTicker) {
            setTicker(editTicker);
            setShares('');
            setPrice('');
        } else {
            setTicker('');
            setShares('');
            setPrice('');
        }
        setSearch('');
    }, [existing, open, editTicker]);

    if (!open) return null;

    const filteredTickers = marketData
        .filter(m => !editTicker && (
            m.ticker.toLowerCase().includes(search.toLowerCase()) ||
            m.name.toLowerCase().includes(search.toLowerCase())
        ))
        .slice(0, 8);

    const handleSubmit = () => {
        if (!ticker || !shares || !price) return;
        const stock: PortfolioStock = {
            ticker,
            shares: Number(shares),
            purchasePrice: Number(price),
            currency: 'EUR',
        };
        if (existing) {
            // Stock already in portfolio → update
            updateStock(editTicker!, stock);
        } else {
            // New stock (0 shares or from search) → add
            addStock(stock);
        }
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 dialog-overlay" onClick={onClose}>
            <div
                className={`w-full max-w-md rounded-2xl shadow-2xl border animate-slideUp ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                    }`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <h2 className="text-lg font-bold">{editTicker ? 'Editar Acción' : 'Añadir Acción'}</h2>
                    <button onClick={onClose} className={`p-1 rounded-lg ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'}`}>
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Ticker selector */}
                    <div>
                        <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Ticker</label>
                        {editTicker ? (
                            <p className="font-bold text-lg">{editTicker}</p>
                        ) : (
                            <div className="relative">
                                <input
                                    type="text"
                                    value={ticker || search}
                                    onChange={e => { setSearch(e.target.value); setTicker(''); }}
                                    placeholder="Buscar empresa..."
                                    className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors ${isDark
                                        ? 'bg-[#1A202C] border-[#4A5568] focus:border-[#5BCC8A] text-white placeholder-[#A0AEC0]'
                                        : 'bg-[#F7FAFC] border-[#E2E8F0] focus:border-[#5BCC8A] text-[#1A202C] placeholder-[#718096]'
                                        } outline-none`}
                                />
                                {search && !ticker && filteredTickers.length > 0 && (
                                    <div className={`absolute top-full left-0 right-0 mt-1 rounded-xl border shadow-xl z-10 max-h-48 overflow-y-auto ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                                        }`}>
                                        {filteredTickers.map(m => (
                                            <button
                                                key={m.ticker}
                                                onClick={() => { setTicker(m.ticker); setSearch(''); }}
                                                className={`w-full text-left px-4 py-2 text-sm flex items-center gap-3 transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#F7FAFC]'
                                                    }`}
                                            >
                                                <img
                                                    src={m.logoUrl}
                                                    alt={m.ticker}
                                                    className="w-6 h-6 rounded-full"
                                                    onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${m.ticker}&background=5BCC8A&color=fff&size=24`; }}
                                                />
                                                <span className="font-medium">{m.ticker}</span>
                                                <span className={isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}>{m.name}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Shares */}
                    <div>
                        <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Cantidad de acciones</label>
                        <input
                            type="number"
                            value={shares}
                            onChange={e => setShares(e.target.value)}
                            placeholder="Ej: 10"
                            min="1"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none ${isDark
                                ? 'bg-[#1A202C] border-[#4A5568] focus:border-[#5BCC8A] text-white placeholder-[#A0AEC0]'
                                : 'bg-[#F7FAFC] border-[#E2E8F0] focus:border-[#5BCC8A] text-[#1A202C] placeholder-[#718096]'
                                }`}
                        />
                    </div>

                    {/* Purchase price */}
                    <div>
                        <label className={`text-sm font-medium mb-1.5 block ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>Precio de compra (€)</label>
                        <input
                            type="number"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            placeholder="Ej: 150.00"
                            step="0.01"
                            className={`w-full px-4 py-2.5 rounded-xl border text-sm transition-colors outline-none ${isDark
                                ? 'bg-[#1A202C] border-[#4A5568] focus:border-[#5BCC8A] text-white placeholder-[#A0AEC0]'
                                : 'bg-[#F7FAFC] border-[#E2E8F0] focus:border-[#5BCC8A] text-[#1A202C] placeholder-[#718096]'
                                }`}
                        />
                    </div>
                </div>

                <div className="p-5 border-t flex justify-end gap-3" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <button
                        onClick={onClose}
                        className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'
                            }`}
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!ticker || !shares || !price}
                        className="px-5 py-2.5 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white rounded-xl text-sm font-semibold hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                    >
                        {editTicker ? 'Guardar cambios' : 'Añadir acción'}
                    </button>
                </div>
            </div>
        </div>
    );
}

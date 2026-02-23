'use client';
// ============================================================
// Import CSV Dialog
// ============================================================
import { usePortfolio } from '@/lib/portfolio-context';
import { X, Upload, FileText } from 'lucide-react';
import { useState } from 'react';
import { PortfolioStock } from '@/lib/types';

interface Props {
    open: boolean;
    onClose: () => void;
}

export default function ImportCsvDialog({ open, onClose }: Props) {
    const { importStocks, theme, marketData } = usePortfolio();
    const isDark = theme === 'dark';
    const [csvText, setCsvText] = useState('');
    const [parsed, setParsed] = useState<PortfolioStock[]>([]);
    const [error, setError] = useState('');

    if (!open) return null;

    const handleParse = () => {
        try {
            const lines = csvText.trim().split('\n').filter(l => l.trim());
            if (lines.length < 2) {
                setError('El CSV debe tener al menos una cabecera y una fila de datos.');
                return;
            }

            const header = lines[0].toLowerCase().split(/[,;\t]/);
            const tickerIdx = header.findIndex(h => h.includes('ticker') || h.includes('símbolo') || h.includes('symbol'));
            const sharesIdx = header.findIndex(h => h.includes('share') || h.includes('cantidad') || h.includes('acciones') || h.includes('quantity'));
            const priceIdx = header.findIndex(h => h.includes('price') || h.includes('precio') || h.includes('cost'));

            if (tickerIdx === -1) {
                setError('No se encontró una columna de "ticker" o "símbolo" en el CSV.');
                return;
            }

            const stocks: PortfolioStock[] = [];
            for (let i = 1; i < lines.length; i++) {
                const cols = lines[i].split(/[,;\t]/);
                const ticker = cols[tickerIdx]?.trim().toUpperCase();
                if (!ticker) continue;

                const isValid = marketData.some(m => m.ticker === ticker);
                if (!isValid) continue;

                stocks.push({
                    ticker,
                    shares: sharesIdx >= 0 ? Number(cols[sharesIdx]) || 1 : 1,
                    purchasePrice: priceIdx >= 0 ? Number(cols[priceIdx]?.replace(',', '.')) || 0 : 0,
                    currency: 'EUR',
                });
            }

            if (stocks.length === 0) {
                setError('No se encontraron acciones válidas del Método Dividendly en el CSV.');
                return;
            }

            setParsed(stocks);
            setError('');
        } catch {
            setError('Error al procesar el CSV. Verifica el formato.');
        }
    };

    const handleImport = () => {
        importStocks(parsed);
        setCsvText('');
        setParsed([]);
        onClose();
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            setCsvText(event.target?.result as string || '');
        };
        reader.readAsText(file);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 dialog-overlay" onClick={onClose}>
            <div
                className={`w-full max-w-lg rounded-2xl shadow-2xl border animate-slideUp ${isDark ? 'bg-[#2D3748] border-[#4A5568]' : 'bg-white border-[#E2E8F0]'
                    }`}
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <FileText size={20} className="text-[#5BCC8A]" />
                        Importar Cartera (CSV)
                    </h2>
                    <button onClick={onClose} className={`p-1 rounded-lg ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'}`}>
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    <p className={`text-sm ${isDark ? 'text-[#A0AEC0]' : 'text-[#718096]'}`}>
                        Pega el contenido de tu CSV o sube un archivo. Se buscarán columnas como &quot;ticker&quot;, &quot;shares&quot; y &quot;price&quot;.
                    </p>

                    <div>
                        <label className={`flex items-center gap-2 px-4 py-2 rounded-xl border cursor-pointer text-sm font-medium transition-colors ${isDark ? 'border-[#4A5568] hover:bg-[#4A5568]' : 'border-[#E2E8F0] hover:bg-[#E2E8F0]'
                            }`}>
                            <Upload size={16} />
                            Subir archivo CSV
                            <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
                        </label>
                    </div>

                    <textarea
                        value={csvText}
                        onChange={e => { setCsvText(e.target.value); setParsed([]); setError(''); }}
                        placeholder="ticker,shares,price&#10;AAPL,10,150.00&#10;MSFT,5,380.00"
                        rows={6}
                        className={`w-full px-4 py-3 rounded-xl border text-sm font-mono transition-colors outline-none resize-none ${isDark
                                ? 'bg-[#1A202C] border-[#4A5568] focus:border-[#5BCC8A] text-white placeholder-[#A0AEC0]'
                                : 'bg-[#F7FAFC] border-[#E2E8F0] focus:border-[#5BCC8A] text-[#1A202C] placeholder-[#718096]'
                            }`}
                    />

                    {error && (
                        <p className="text-sm text-[#FF6B6B] bg-[#FF6B6B]/10 px-3 py-2 rounded-lg">{error}</p>
                    )}

                    {parsed.length > 0 && (
                        <div className={`rounded-xl border p-3 ${isDark ? 'border-[#4A5568] bg-[#1A202C]/50' : 'border-[#E2E8F0] bg-[#F7FAFC]'}`}>
                            <p className="text-sm font-semibold mb-2 text-[#5BCC8A]">✓ {parsed.length} acciones encontradas</p>
                            <div className="flex flex-wrap gap-1.5">
                                {parsed.map(s => (
                                    <span key={s.ticker} className={`px-2 py-1 rounded-md text-xs font-medium ${isDark ? 'bg-[#4A5568]' : 'bg-[#E2E8F0]'
                                        }`}>
                                        {s.ticker} ({s.shares})
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-5 border-t flex justify-end gap-3" style={{ borderColor: isDark ? '#4A5568' : '#E2E8F0' }}>
                    <button onClick={onClose} className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${isDark ? 'hover:bg-[#4A5568]' : 'hover:bg-[#E2E8F0]'
                        }`}>
                        Cancelar
                    </button>
                    {parsed.length > 0 ? (
                        <button onClick={handleImport} className="px-5 py-2.5 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white rounded-xl text-sm font-semibold hover:scale-105 transition-transform">
                            Importar {parsed.length} acciones
                        </button>
                    ) : (
                        <button onClick={handleParse} disabled={!csvText.trim()} className="px-5 py-2.5 bg-gradient-to-r from-[#5BCC8A] to-[#06BCC1] text-white rounded-xl text-sm font-semibold hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100">
                            Analizar CSV
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

'use client';
// ============================================================
// Dividendly - Portfolio Context (State Management)
// ============================================================
import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
import { Stock, PortfolioStock, MarketStock, CorrectionFactors, Theme } from './types';
import { MOCK_MARKET_DATA, RISK_PROFILES } from './mock-data';
import { createClient } from '@/utils/supabase/client';

interface PortfolioContextType {
    // Portfolio
    portfolioStocks: PortfolioStock[];
    enrichedStocks: Stock[];
    addStock: (stock: PortfolioStock) => void;
    updateStock: (ticker: string, stock: PortfolioStock) => void;
    removeStock: (ticker: string) => void;
    importStocks: (stocks: PortfolioStock[]) => void;
    // Market data
    marketData: MarketStock[];
    marketDataLoading: boolean;
    // Correction factors
    factors: CorrectionFactors;
    setFactors: (factors: CorrectionFactors) => void;
    activeProfile: string;
    setActiveProfile: (profile: string) => void;
    // Theme
    theme: Theme;
    toggleTheme: () => void;
    // Active tab
    activeTab: string;
    setActiveTab: (tab: string) => void;
    // Analysis dialog
    analysisStock: Stock | null;
    setAnalysisStock: (stock: Stock | null) => void;
    // Toast
    toast: { message: string; type: 'success' | 'error' } | null;
    showToast: (message: string, type?: 'success' | 'error') => void;
    // User
    user: any;
}

const PortfolioContext = createContext<PortfolioContextType | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
    const [portfolioStocks, setPortfolioStocks] = useState<PortfolioStock[]>([]);
    const [marketData, setMarketData] = useState<MarketStock[]>(MOCK_MARKET_DATA);
    const [marketDataLoading, setMarketDataLoading] = useState(true);
    const [factors, setFactors] = useState<CorrectionFactors>(RISK_PROFILES[1].factors);
    const [activeProfile, setActiveProfile] = useState('balanced');
    const [theme, setTheme] = useState<Theme>('dark');
    const [activeTab, setActiveTab] = useState('portfolio');
    const [analysisStock, setAnalysisStock] = useState<Stock | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const supabase = createClient();
    const [user, setUser] = useState<any>(null);

    // Initial load: Get user and their stocks
    useEffect(() => {
        async function loadData() {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);

            if (user) {
                // Load user stocks
                const { data: userStocks, error } = await supabase
                    .from('user_stocks')
                    .select('*');

                if (!error && userStocks) {
                    const formattedStocks: PortfolioStock[] = userStocks.map(s => ({
                        ticker: s.ticker,
                        shares: Number(s.shares),
                        purchasePrice: Number(s.purchase_price),
                        currency: s.currency as 'EUR' | 'USD' | 'GBP',
                    }));
                    setPortfolioStocks(formattedStocks);
                }
            }

            // Load market data
            try {
                const res = await fetch('/api/market-data');
                if (!res.ok) throw new Error('API response not ok');
                const data = await res.json();
                if (data.stocks && data.stocks.length > 0) {
                    setMarketData(data.stocks);
                }
            } catch (err) {
                console.warn('Failed to load market data, using mock:', err);
                setPortfolioStocks(prev => prev.length > 0 ? prev : MOCK_MARKET_DATA.map(s => ({
                    ticker: s.ticker,
                    shares: 0,
                    purchasePrice: 0,
                    currency: 'EUR' as const,
                })));
            } finally {
                setMarketDataLoading(false);
            }
        }
        loadData();
    }, []);

    const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }, []);

    const enrichedStocks: Stock[] = useMemo(() => {
        return marketData.map(market => {
            const userStock = portfolioStocks.find(ps => ps.ticker === market.ticker);
            return {
                ...market,
                currentPrice: market.price,
                shares: userStock ? userStock.shares : 0,
                purchasePrice: userStock ? userStock.purchasePrice : 0,
                currency: userStock ? userStock.currency : (market.currency || 'EUR'),
            };
        });
    }, [portfolioStocks, marketData]);

    const addStock = useCallback(async (stock: PortfolioStock) => {
        if (!user) {
            showToast('Inicia sesión para guardar cambios', 'error');
            return;
        }

        // Check if stock exists to update or insert
        const existing = portfolioStocks.find(s => s.ticker === stock.ticker);
        let newStock = stock;

        if (existing) {
            const totalShares = existing.shares + stock.shares;
            const avgPrice = totalShares > 0
                ? ((existing.shares * existing.purchasePrice) + (stock.shares * stock.purchasePrice)) / totalShares
                : stock.purchasePrice;

            newStock = {
                ...existing,
                shares: totalShares,
                purchasePrice: Math.round(avgPrice * 100) / 100,
            };
        }

        const { error } = await supabase
            .from('user_stocks')
            .upsert({
                user_id: user.id,
                ticker: newStock.ticker,
                shares: newStock.shares,
                purchase_price: newStock.purchasePrice,
                currency: newStock.currency
            }, { onConflict: 'user_id,ticker' });

        if (error) {
            showToast('Error al guardar acción', 'error');
            console.error(error);
            return;
        }

        setPortfolioStocks(prev => {
            const exists = prev.find(s => s.ticker === stock.ticker);
            if (exists) {
                return prev.map(s => s.ticker === stock.ticker ? newStock : s);
            }
            return [...prev, stock];
        });
        showToast(`${stock.ticker} añadida a la cartera`);
    }, [user, portfolioStocks, showToast]);

    const updateStock = useCallback(async (ticker: string, stock: PortfolioStock) => {
        if (!user) return;

        const { error } = await supabase
            .from('user_stocks')
            .update({
                shares: stock.shares,
                purchase_price: stock.purchasePrice,
                currency: stock.currency
            })
            .eq('user_id', user.id)
            .eq('ticker', ticker);

        if (error) {
            showToast('Error al actualizar', 'error');
            return;
        }

        setPortfolioStocks(prev => prev.map(s => s.ticker === ticker ? stock : s));
        showToast(`${stock.ticker} actualizada`);
    }, [user, showToast]);

    const removeStock = useCallback(async (ticker: string) => {
        if (!user) return;

        const { error } = await supabase
            .from('user_stocks')
            .delete()
            .eq('user_id', user.id)
            .eq('ticker', ticker);

        if (error) {
            showToast('Error al eliminar', 'error');
            return;
        }

        setPortfolioStocks(prev => prev.filter(s => s.ticker !== ticker));
        showToast(`${ticker} eliminada de la cartera`);
    }, [user, showToast]);

    const importStocks = useCallback(async (stocks: PortfolioStock[]) => {
        if (!user) return;
        // Batch insert/upsert
        const userId = user.id;
        const rows = stocks.map(s => ({
            user_id: userId,
            ticker: s.ticker,
            shares: s.shares,
            purchase_price: s.purchasePrice,
            currency: s.currency,
        }));

        const { error } = await supabase
            .from('user_stocks')
            .upsert(rows, { onConflict: 'user_id,ticker' });

        if (!error) {
            setPortfolioStocks(stocks);
            showToast(`${stocks.length} acciones importadas`);
        }
    }, [user, showToast]);

    const toggleTheme = useCallback(() => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    }, []);

    return (
        <PortfolioContext.Provider value={{
            user,
            portfolioStocks,
            enrichedStocks,
            addStock,
            updateStock,
            removeStock,
            importStocks,
            marketData,
            marketDataLoading,
            factors,
            setFactors,
            activeProfile,
            setActiveProfile,
            theme,
            toggleTheme,
            activeTab,
            setActiveTab,
            analysisStock,
            setAnalysisStock,
            toast,
            showToast,
        }}>
            {children}
        </PortfolioContext.Provider>
    );
}

export function usePortfolio() {
    const context = useContext(PortfolioContext);
    if (!context) throw new Error('usePortfolio must be used within PortfolioProvider');
    return context;
}

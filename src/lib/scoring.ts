// ============================================================
// Dividendly - Scoring Algorithm (Método Dividendly)
// ============================================================
import { Stock, ScoredStock, CorrectionFactors } from './types';

/**
 * Calculates the portfolio weight score (0-100).
 * Stocks with too high a percentage are penalized.
 * Stocks below the ideal weight get bonus points.
 */
function calculatePortfolioScore(
    stock: Stock,
    allStocks: Stock[]
): number {
    const totalValue = allStocks.reduce((sum, s) => sum + s.shares * s.currentPrice, 0);
    if (totalValue === 0) return 100;

    const stockValue = stock.shares * stock.currentPrice;
    const stockPercentage = (stockValue / totalValue) * 100;
    const idealPercentage = 100 / allStocks.length;

    if (stockPercentage === 0) return 100;

    const ratio = stockPercentage / idealPercentage;

    if (ratio <= 0.5) return 100;
    if (ratio <= 1.0) return 80 + (1 - ratio) * 40;
    if (ratio <= 1.5) return 80 - (ratio - 1) * 80;
    if (ratio <= 2.0) return 40 - (ratio - 1.5) * 60;
    return Math.max(0, 10 - (ratio - 2) * 10);
}

/**
 * Calculates the sector diversification score (0-100).
 * Sectors with too many stocks are penalized.
 */
function calculateSectorScore(
    stock: Stock,
    allStocks: Stock[]
): number {
    const sectorCounts: Record<string, number> = {};
    allStocks.forEach(s => {
        sectorCounts[s.sector] = (sectorCounts[s.sector] || 0) + 1;
    });

    const totalStocks = allStocks.length;
    const uniqueSectors = Object.keys(sectorCounts).length;
    const idealCountPerSector = totalStocks / uniqueSectors;
    const currentSectorCount = sectorCounts[stock.sector] || 0;

    const ratio = currentSectorCount / idealCountPerSector;

    if (ratio <= 0.8) return 100;
    if (ratio <= 1.2) return 90;
    if (ratio <= 1.5) return 70;
    if (ratio <= 2.0) return 50;
    return Math.max(0, 30 - (ratio - 2) * 15);
}

/**
 * Calculates the final score for a stock based on all factors
 * and the user's correction factors.
 */
export function scoreStocks(
    stocks: Stock[],
    factors: CorrectionFactors
): ScoredStock[] {
    const totalWeight = factors.portfolio + factors.dividend + factors.sector + factors.trend;

    return stocks.map(stock => {
        const portfolioScore = calculatePortfolioScore(stock, stocks);
        const dividendFinalScore = stock.dividendScore;
        const sectorScore = calculateSectorScore(stock, stocks);
        // Inverted: stocks that have dropped more (lower trendScore) are better buying opportunities
        const trendFinalScore = 100 - stock.trendScore;

        const weightedSum =
            portfolioScore * factors.portfolio +
            dividendFinalScore * factors.dividend +
            sectorScore * factors.sector +
            trendFinalScore * factors.trend;

        const finalScore = totalWeight > 0 ? weightedSum / totalWeight : 0;

        return {
            ...stock,
            portfolioScore: Math.round(portfolioScore),
            dividendFinalScore: Math.round(dividendFinalScore),
            sectorScore: Math.round(sectorScore),
            trendFinalScore: Math.round(trendFinalScore),
            finalScore: Math.round(finalScore * 10) / 10,
        };
    }).sort((a, b) => b.finalScore - a.finalScore);
}

/**
 * Compound interest calculator for the Simulator tab.
 */
export function calculateCompoundInterest(
    initialCapital: number,
    monthlyContribution: number,
    annualRate: number,
    years: number
) {
    const results = [];
    const monthlyRate = annualRate / 100 / 12;
    let accumulated = initialCapital;
    let totalContributed = initialCapital;

    results.push({
        year: 0,
        futureValue: Math.round(accumulated * 100) / 100,
        capitalContributed: Math.round(totalContributed * 100) / 100,
    });

    for (let year = 1; year <= years; year++) {
        for (let month = 0; month < 12; month++) {
            accumulated = accumulated * (1 + monthlyRate) + monthlyContribution;
            totalContributed += monthlyContribution;
        }
        results.push({
            year,
            futureValue: Math.round(accumulated * 100) / 100,
            capitalContributed: Math.round(totalContributed * 100) / 100,
        });
    }

    return results;
}

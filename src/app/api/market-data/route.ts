// ============================================================
// Dividendly - Market Data API Route
// GET /api/market-data
// ============================================================
import { NextResponse } from 'next/server';
import { fetchMarketData } from '@/lib/sheets-service';

export const revalidate = 3600; // ISR: revalidate every hour

export async function GET() {
    try {
        const stocks = await fetchMarketData();
        return NextResponse.json({ stocks, updatedAt: new Date().toISOString() });
    } catch (error) {
        console.error('Error fetching market data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch market data', stocks: [] },
            { status: 500 }
        );
    }
}

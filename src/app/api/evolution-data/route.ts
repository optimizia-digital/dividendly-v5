import { NextResponse } from 'next/server';
import { fetchEvolutionData } from '@/lib/sheets-service';

export async function GET() {
    try {
        const data = await fetchEvolutionData();

        return NextResponse.json({
            data,
            lastUpdated: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Error fetching evolution data:', error);
        return NextResponse.json(
            { error: 'Failed to fetch evolution data' },
            { status: 500 }
        );
    }
}

// ============================================================
// Dividendly - Google Sheets Data Service
// Reads public spreadsheet data via CSV export
// ============================================================
import { MarketStock } from './types';

const SPREADSHEET_ID = '1J5jnHX-v0XGDgs7FfnlGasLvjs9AUtm1yw-BUnjj1Ww';
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv`;

/**
 * Parse a Spanish-formatted number string to a JS number.
 * Handles formats like "174,61", "-2,97%", "1,67%", etc.
 */
function parseSpanishNumber(value: string): number {
    if (!value || value.trim() === '') return 0;
    // Remove percentage sign
    const cleaned = value.replace('%', '').trim();
    // Replace comma with dot for decimal
    const normalized = cleaned.replace(',', '.');
    const num = parseFloat(normalized);
    return isNaN(num) ? 0 : num;
}

/**
 * Parse CSV content, handling quoted fields with commas and newlines.
 */
function parseCSV(text: string): string[][] {
    const rows: string[][] = [];
    let currentRow: string[] = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const nextChar = text[i + 1];

        if (inQuotes) {
            if (char === '"' && nextChar === '"') {
                // Escaped quote
                currentField += '"';
                i++;
            } else if (char === '"') {
                // End of quoted field
                inQuotes = false;
            } else {
                currentField += char;
            }
        } else {
            if (char === '"') {
                inQuotes = true;
            } else if (char === ',') {
                currentRow.push(currentField);
                currentField = '';
            } else if (char === '\r' && nextChar === '\n') {
                currentRow.push(currentField);
                currentField = '';
                rows.push(currentRow);
                currentRow = [];
                i++; // Skip \n
            } else if (char === '\n') {
                currentRow.push(currentField);
                currentField = '';
                rows.push(currentRow);
                currentRow = [];
            } else {
                currentField += char;
            }
        }
    }

    // Push last field and row
    if (currentField || currentRow.length > 0) {
        currentRow.push(currentField);
        rows.push(currentRow);
    }

    return rows;
}

/**
 * Map investment moment string to typed value
 */
function mapInvestmentMoment(value: string): MarketStock['investmentMoment'] {
    const normalized = value.trim();
    const map: Record<string, MarketStock['investmentMoment']> = {
        'Bajo': 'Bajo',
        'Regular': 'Regular',
        'Normal': 'Normal',
        'Bueno': 'Bueno',
        'Excelente': 'Excelente',
    };
    return map[normalized] || 'Regular';
}

/**
 * Map currency string to typed value
 */
function mapCurrency(value: string): 'EUR' | 'USD' | 'GBP' {
    const normalized = value.trim().toUpperCase();
    if (normalized === 'EUR') return 'EUR';
    if (normalized === 'GBP') return 'GBP';
    return 'USD';
}

/**
 * Fetch and parse market data from the public Google Sheet.
 * 
 * Column mapping (0-indexed):
 *  0: NOMBRE EMPRESA
 *  1: Ticker
 *  2: Bolsa
 *  3: Precio actual (€/$)
 *  4: Divisa
 *  5: Precio actual (€)
 *  6: Precio -30 ($)
 *  7: Precio -30 (€)
 *  8: Rendimiento dividendo
 *  9: Sector
 * 10: Caída 30 días
 * 11: Tendencia
 * 12: Dividendo (score)
 * 13: Investing URL
 * 14: Empresa (descripción)
 * 15: Sector (descripción)
 * 16: Compra (descripción)
 * 17: Momento
 * 18: Puntos por empresa
 * 19: Logo URL (header row has image link)
 * 20: Columna 1 (logo per-row)
 */
export async function fetchMarketData(): Promise<MarketStock[]> {
    const response = await fetch(CSV_URL, {
        next: { revalidate: 3600 } // Cache for 1 hour
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch spreadsheet: ${response.status}`);
    }

    const text = await response.text();
    const rows = parseCSV(text);

    // Skip header row
    if (rows.length < 2) return [];

    const stocks: MarketStock[] = [];

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        // Skip empty rows
        if (!row[1] || row[1].trim() === '') continue;

        const ticker = row[1]?.trim() || '';
        const name = row[0]?.trim() || '';
        const market = row[2]?.trim() || '';
        const priceLocal = parseSpanishNumber(row[3] || '');
        const currency = mapCurrency(row[4] || '');
        const priceEUR = parseSpanishNumber(row[5] || '');
        const price30EUR = parseSpanishNumber(row[7] || '');
        const dividendYield = parseSpanishNumber(row[8] || '');
        const sector = row[9]?.trim() || '';
        const drop30Days = parseSpanishNumber(row[10] || '');
        const trendScore = parseSpanishNumber(row[11] || '');
        const dividendScore = parseSpanishNumber(row[12] || '');
        const investingUrl = row[13]?.trim() || '';
        const companyDescription = row[14]?.trim() || '';
        const sectorDescription = row[15]?.trim() || '';
        const purchaseMoment = row[16]?.trim() || '';
        const investmentMoment = mapInvestmentMoment(row[17] || '');
        const totalScore = parseSpanishNumber(row[18] || '');
        // Logo URL is in column 19 (T in spreadsheet, postimg.cc links)
        const logoUrl = row[19]?.trim() || '';

        // Use price in EUR as the standard price
        const price = priceEUR > 0 ? priceEUR : priceLocal;

        stocks.push({
            ticker,
            name,
            price,
            sector,
            market,
            currency,
            logoUrl,
            investingUrl,
            dividendScore,
            trendScore,
            companyDescription,
            sectorDescription,
            purchaseMoment,
            investmentMoment,
            dividendYield,
            drop30Days,
            totalScore,
            priceEUR,
            price30EUR,
        });
    }

    return stocks;
}

const EVOLUTION_SPREADSHEET_ID = '1IeUseja1iliOhDbcDJ0JaECqA3ZOUY_SZ2BbDCZJs7E';
const EVOLUTION_CSV_URL = `https://docs.google.com/spreadsheets/d/${EVOLUTION_SPREADSHEET_ID}/export?format=csv`;

import { EvolutionDataPoint } from './types';

export async function fetchEvolutionData(): Promise<EvolutionDataPoint[]> {
    const response = await fetch(EVOLUTION_CSV_URL, {
        next: { revalidate: 3600 }
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch evolution spreadsheet: ${response.status}`);
    }

    const text = await response.text();
    const rows = parseCSV(text);

    // Skip header row
    if (rows.length < 2) return [];

    const data: EvolutionDataPoint[] = [];

    for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (!row[0] || row[0].trim() === '') continue;

        // Parse date DD/MM/YYYY to YYYY-MM-DD
        const dateParts = row[0].trim().split('/');
        let dateStr = row[0].trim();
        if (dateParts.length === 3) {
            // Reformat to YYYY-MM-DD for easier sorting/charting
            dateStr = `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`;
        }

        const capitalContributed = parseSpanishNumber(row[1] || '0');
        const portfolioValue = parseSpanishNumber(row[2] || '0');

        data.push({
            date: dateStr,
            capitalContributed,
            portfolioValue
        });
    }

    return data;
}

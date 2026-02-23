// ============================================================
// Dividendly - Type Definitions
// ============================================================

export interface Stock {
  ticker: string;
  name: string;
  shares: number;
  purchasePrice: number;
  currentPrice: number;
  currency: 'EUR' | 'USD' | 'GBP';
  sector: string;
  market: string;
  logoUrl: string;
  investingUrl: string;
  dividendScore: number;
  trendScore: number;
  companyDescription: string;
  sectorDescription: string;
  purchaseMoment: string;
  investmentMoment: 'Bajo' | 'Regular' | 'Normal' | 'Bueno' | 'Excelente';
}

export interface UserPortfolio {
  stocks: PortfolioStock[];
}

export interface PortfolioStock {
  ticker: string;
  shares: number;
  purchasePrice: number;
  currency: 'EUR' | 'USD' | 'GBP';
}

export interface MarketStock {
  ticker: string;
  name: string;
  price: number;
  sector: string;
  market: string;
  logoUrl: string;
  investingUrl: string;
  dividendScore: number;
  trendScore: number;
  companyDescription: string;
  sectorDescription: string;
  purchaseMoment: string;
  investmentMoment: 'Bajo' | 'Regular' | 'Normal' | 'Bueno' | 'Excelente';
  // Fields from Google Sheets
  currency?: 'EUR' | 'USD' | 'GBP';
  dividendYield?: number;
  drop30Days?: number;
  totalScore?: number;
  priceEUR?: number;
  price30EUR?: number;
}

export interface ScoredStock extends Stock {
  portfolioScore: number;
  dividendFinalScore: number;
  sectorScore: number;
  trendFinalScore: number;
  finalScore: number;
}

export interface CorrectionFactors {
  portfolio: number;
  dividend: number;
  sector: number;
  trend: number;
}

export interface RiskProfile {
  name: string;
  label: string;
  description: string;
  factors: CorrectionFactors;
  icon: string;
}

export interface SimulatorInputs {
  initialCapital: number;
  monthlyContribution: number;
  annualInterestRate: number;
  years: number;
  financialGoal?: number;
}

export interface SimulatorResult {
  year: number;
  futureValue: number;
  capitalContributed: number;
}

export interface EvolutionDataPoint {
  date: string;
  portfolioValue: number;
  capitalContributed: number;
}

export type Theme = 'dark' | 'light';

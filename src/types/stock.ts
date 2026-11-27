export interface StockValuation {
  ticker: string;
  companyName: string;
  sector: string;
  isCustomWatchlist: boolean;
  fallbackPrice: number; // Last close price used before first live tick arrives
  forwardEps: number;
  epsGrowthEst: number; // e.g., 28.5 for 28.5%
  peLow5Y: number;
  peMedian5Y: number;
  peHigh5Y: number;
}

export interface LiveEnrichedStock extends StockValuation {
  livePrice: number;
  priceDirection: 'up' | 'down' | 'neutral';
  liveForwardPe: number;
  discountToMedian: number; // Positive % means undervalued vs. 5Y median
  rangePercentile: number;  // 0% = 5Y Low, 100% = 5Y High
  pegRatio: number;
}

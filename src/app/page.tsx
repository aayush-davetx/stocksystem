import { ScreenerTable } from '@/components/ScreenerTable';
import { StockValuation } from '@/types/stock';

const SEED_VALUATIONS: StockValuation[] = [
  {
    ticker: 'NU',
    companyName: 'Nu Holdings Ltd.',
    sector: 'Financials',
    isCustomWatchlist: true,
    fallbackPrice: 11.85,
    forwardEps: 0.62,
    epsGrowthEst: 38.0,
    peLow5Y: 16.5,
    peMedian5Y: 28.0,
    peHigh5Y: 46.0,
  },
  {
    ticker: 'GOOGL',
    companyName: 'Alphabet Inc.',
    sector: 'Communication Services',
    isCustomWatchlist: false,
    fallbackPrice: 174.50,
    forwardEps: 8.95,
    epsGrowthEst: 16.5,
    peLow5Y: 17.2,
    peMedian5Y: 24.5,
    peHigh5Y: 31.8,
  },
  {
    ticker: 'META',
    companyName: 'Meta Platforms Inc.',
    sector: 'Communication Services',
    isCustomWatchlist: false,
    fallbackPrice: 582.00,
    forwardEps: 25.40,
    epsGrowthEst: 18.2,
    peLow5Y: 12.8,
    peMedian5Y: 23.4,
    peHigh5Y: 33.0,
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Live Valuation Opportunity Screener
          </h1>
          <p className="text-sm text-slate-400">
            Real-time Forward P/E ranked by discount to historical valuation medians.
          </p>
        </div>
        <ScreenerTable initialStocks={SEED_VALUATIONS} />
      </div>
    </main>
  );
}

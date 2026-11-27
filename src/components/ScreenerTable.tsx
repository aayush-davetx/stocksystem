'use client';

import { useMemo, useState } from 'react';
import { LiveEnrichedStock, StockValuation } from '@/types/stock';
import { useLiveQuotes } from '@/hooks/useLiveQuotes';
import { PeRangeBar } from './PeRangeBar';

interface ScreenerTableProps {
  initialStocks: StockValuation[];
}

export function ScreenerTable({ initialStocks }: ScreenerTableProps) {
  const [onlyWatchlist, setOnlyWatchlist] = useState(false);
  const [maxPeg, setMaxPeg] = useState<number>(2.5);

  const tickers = useMemo(() => initialStocks.map((s) => s.ticker), [initialStocks]);
  const { quotes, isConnected } = useLiveQuotes(tickers);

  const rankedOpportunities = useMemo(() => {
    const enriched: LiveEnrichedStock[] = initialStocks.map((stock) => {
      const live = quotes[stock.ticker];
      const livePrice = live?.price ?? stock.fallbackPrice;
      const liveForwardPe = stock.forwardEps > 0 ? livePrice / stock.forwardEps : 0;
      const discountToMedian =
        stock.peMedian5Y > 0
          ? ((stock.peMedian5Y - liveForwardPe) / stock.peMedian5Y) * 100
          : 0;
      const rangePercentile =
        stock.peHigh5Y > stock.peLow5Y
          ? ((liveForwardPe - stock.peLow5Y) / (stock.peHigh5Y - stock.peLow5Y)) * 100
          : 50;
      const pegRatio =
        stock.epsGrowthEst > 0 ? liveForwardPe / stock.epsGrowthEst : 99;

      return {
        ...stock,
        livePrice,
        priceDirection: live?.direction ?? 'neutral',
        liveForwardPe,
        discountToMedian,
        rangePercentile,
        pegRatio,
      };
    });

    return enriched
      .filter((s) => (!onlyWatchlist || s.isCustomWatchlist) && s.pegRatio <= maxPeg)
      .sort((a, b) => b.discountToMedian - a.discountToMedian);
  }, [initialStocks, quotes, onlyWatchlist, maxPeg]);

  return (
    <div className="space-y-4">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-3">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span className="text-sm font-medium text-slate-200">
            {isConnected ? 'Live Market Feed Connected' : 'Connecting / Market Closed (Showing Last Close)'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyWatchlist}
              onChange={(e) => setOnlyWatchlist(e.target.checked)}
              className="rounded border-slate-700 bg-slate-800 text-emerald-500"
            />
            Pinned Watchlist Only (e.g. NU)
          </label>

          <select
            value={maxPeg}
            onChange={(e) => setMaxPeg(Number(e.target.value))}
            className="bg-slate-800 text-sm text-slate-200 rounded-lg px-3 py-1.5 border border-slate-700"
          >
            <option value={99}>Any PEG Ratio</option>
            <option value={2.0}>PEG &le; 2.0</option>
            <option value={1.5}>PEG &le; 1.5 (GARP)</option>
            <option value={1.0}>PEG &le; 1.0 (Deep Growth Value)</option>
          </select>
        </div>
      </div>

      {/* Live Ranked Valuation Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900 text-slate-400 uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Ticker</th>
              <th className="px-4 py-3">Live Price</th>
              <th className="px-4 py-3">Fwd EPS</th>
              <th className="px-4 py-3">Live Fwd P/E</th>
              <th className="px-4 py-3">Historical P/E Band</th>
              <th className="px-4 py-3">Discount vs. Med</th>
              <th className="px-4 py-3">PEG</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80 text-slate-200">
            {rankedOpportunities.map((stock) => (
              <tr key={stock.ticker} className="hover:bg-slate-900/60 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{stock.ticker}</span>
                    {stock.isCustomWatchlist && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Pinned
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">{stock.companyName}</div>
                </td>

                <td
                  className={`px-4 py-3 font-mono font-semibold transition-colors ${
                    stock.priceDirection === 'up'
                      ? 'text-emerald-400'
                      : stock.priceDirection === 'down'
                      ? 'text-rose-400'
                      : 'text-slate-100'
                  }`}
                >
                  ${stock.livePrice.toFixed(2)}
                </td>

                <td className="px-4 py-3 font-mono text-slate-300">
                  ${stock.forwardEps.toFixed(2)}
                </td>

                <td className="px-4 py-3 font-mono font-semibold text-white">
                  {stock.liveForwardPe.toFixed(1)}x
                </td>

                <td className="px-4 py-3">
                  <PeRangeBar
                    current={stock.liveForwardPe}
                    low={stock.peLow5Y}
                    median={stock.peMedian5Y}
                    high={stock.peHigh5Y}
                  />
                </td>

                <td className="px-4 py-3 font-mono font-bold">
                  <span
                    className={
                      stock.discountToMedian >= 15
                        ? 'text-emerald-400'
                        : stock.discountToMedian > 0
                        ? 'text-emerald-300/80'
                        : 'text-rose-400'
                    }
                  >
                    {stock.discountToMedian > 0 ? '+' : ''}
                    {stock.discountToMedian.toFixed(1)}%
                  </span>
                </td>

                <td className="px-4 py-3 font-mono text-slate-300">
                  {stock.pegRatio < 50 ? stock.pegRatio.toFixed(2) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

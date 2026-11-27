interface PeRangeBarProps {
  current: number;
  low: number;
  median: number;
  high: number;
}

export function PeRangeBar({ current, low, median, high }: PeRangeBarProps) {
  const span = Math.max(high - low, 0.1);
  const clamp = (val: number) => Math.min(Math.max(((val - low) / span) * 100, 0), 100);

  const currentPct = clamp(current);
  const medianPct = clamp(median);
  const isUndervalued = current < median;

  return (
    <div className="w-40">
      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
        <span>{low.toFixed(1)}x</span>
        <span className="text-slate-300 font-medium">Med {median.toFixed(1)}x</span>
        <span>{high.toFixed(1)}x</span>
      </div>
      <div className="relative h-2 bg-slate-800 rounded-full">
        {/* Historical Median Marker */}
        <div
          className="absolute top-[-2px] bottom-[-2px] w-0.5 bg-slate-400 z-10"
          style={{ left: `${medianPct}%` }}
          title={`Historical Median P/E: ${median.toFixed(1)}x`}
        />
        {/* Live Forward P/E Dot */}
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-slate-950 transition-all duration-300 ${
            isUndervalued ? 'bg-emerald-400' : 'bg-amber-400'
          }`}
          style={{ left: `${currentPct}%` }}
          title={`Live Forward P/E: ${current.toFixed(1)}x`}
        />
      </div>
    </div>
  );
}

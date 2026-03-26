import { useMemo } from 'react';

export default function CorridorTable({ data }) {
  const corridors = useMemo(() => {
    const map = {};
    for (const r of data) {
      if (r.status !== 'confirmed') continue;
      const key = `${r.sourceMarket} → ${r.destinationMarket}`;
      if (!map[key]) map[key] = { corridor: key, bookings: 0, revenue: 0 };
      map[key].bookings++;
      map[key].revenue += r.usdAmount;
    }
    return Object.values(map)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8)
      .map(c => ({ ...c, revenue: Math.round(c.revenue) }));
  }, [data]);

  const maxRevenue = corridors[0]?.revenue || 1;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-700 mb-5">Top Corridors</h2>
      <div className="space-y-3">
        {corridors.map((c, i) => (
          <div key={c.corridor}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 w-4 tabular-nums">{i + 1}</span>
                <span className="text-sm font-medium text-slate-700">{c.corridor}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">{c.bookings} policies</span>
                <span className="text-sm font-semibold text-slate-900 tabular-nums w-20 text-right">
                  ${c.revenue.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden ml-6">
              <div
                className="h-full bg-indigo-400 rounded-full"
                style={{ width: `${(c.revenue / maxRevenue) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer,
} from 'recharts';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-slate-700">{d.market}</p>
      <p className="text-slate-600 mt-1">Net Revenue: <span className="font-medium text-slate-900">${d.revenue.toLocaleString()}</span></p>
      <p className="text-slate-600">Policies: <span className="font-medium text-slate-900">{d.bookings}</span></p>
    </div>
  );
};

export default function MarketChart({ data }) {
  const chartData = useMemo(() => {
    const markets = {};
    for (const r of data) {
      if (r.status !== 'confirmed') continue;
      if (!markets[r.sourceMarket]) markets[r.sourceMarket] = { market: r.sourceMarket, revenue: 0, bookings: 0 };
      markets[r.sourceMarket].revenue += r.usdAmount;
      markets[r.sourceMarket].bookings++;
    }
    return Object.values(markets)
      .sort((a, b) => b.revenue - a.revenue)
      .map(m => ({ ...m, revenue: Math.round(m.revenue) }));
  }, [data]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-700 mb-5">Net Revenue by Source Market</h2>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 0, right: 16, bottom: 0, left: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
          <XAxis
            type="number"
            tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
            tick={{ fontSize: 12, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="market"
            tick={{ fontSize: 12, fill: '#64748b', fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
            width={28}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
          <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

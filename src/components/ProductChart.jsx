import { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = { CDW: '#2563eb', Excess: '#f59e0b' };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-slate-700">{d.name}</p>
      <p className="text-slate-600 mt-1">Policies: <span className="font-medium text-slate-900">{d.count}</span></p>
      <p className="text-slate-600">Revenue: <span className="font-medium text-slate-900">${d.revenue.toLocaleString()}</span></p>
      <p className="text-slate-600">Share: <span className="font-medium text-slate-900">{d.pct}%</span></p>
    </div>
  );
};

const renderLegend = (props) => {
  const { payload } = props;
  return (
    <div className="flex flex-col gap-2 mt-2">
      {payload.map((entry) => (
        <div key={entry.value} className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ background: entry.color }} />
            <span className="text-slate-600">{entry.value}</span>
          </div>
          <span className="font-medium text-slate-900 tabular-nums">{entry.payload.pct}%</span>
        </div>
      ))}
    </div>
  );
};

export default function ProductChart({ data }) {
  const chartData = useMemo(() => {
    const products = {};
    for (const r of data) {
      if (r.status !== 'confirmed' || !r.productType) continue;
      if (!products[r.productType]) products[r.productType] = { name: r.productType, count: 0, revenue: 0 };
      products[r.productType].count++;
      products[r.productType].revenue += r.usdAmount;
    }
    const vals = Object.values(products);
    const total = vals.reduce((s, v) => s + v.count, 0);
    return vals.map(v => ({
      ...v,
      revenue: Math.round(v.revenue),
      pct: total > 0 ? Math.round((v.count / total) * 100) : 0,
    }));
  }, [data]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-700 mb-5">Product Split</h2>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="45%"
            innerRadius={58}
            outerRadius={85}
            paddingAngle={3}
            dataKey="count"
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name] || '#64748b'} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend content={renderLegend} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

import { useMemo } from 'react';

const INITIAL = {
  dateFrom: '2025-10-01',
  dateTo: '2026-03-25',
  sourceMarket: 'all',
  destinationMarket: 'all',
  productType: 'all',
};

export default function Filters({ filters, onChange, records }) {
  const sourceMarkets = useMemo(
    () => [...new Set(records.map(r => r.sourceMarket))].sort(),
    [records]
  );
  const destMarkets = useMemo(
    () => [...new Set(records.map(r => r.destinationMarket))].sort(),
    [records]
  );

  const set = (key, value) => onChange(prev => ({ ...prev, [key]: value }));

  const inputCls =
    'text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

  return (
    <div className="bg-white rounded-xl border border-slate-200 px-5 py-4 shadow-sm flex flex-wrap gap-4 items-end">
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">From</label>
        <input
          type="date"
          value={filters.dateFrom}
          onChange={e => set('dateFrom', e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">To</label>
        <input
          type="date"
          value={filters.dateTo}
          onChange={e => set('dateTo', e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Source Market</label>
        <select
          value={filters.sourceMarket}
          onChange={e => set('sourceMarket', e.target.value)}
          className={inputCls}
        >
          <option value="all">All Markets</option>
          {sourceMarkets.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Destination</label>
        <select
          value={filters.destinationMarket}
          onChange={e => set('destinationMarket', e.target.value)}
          className={inputCls}
        >
          <option value="all">All Destinations</option>
          {destMarkets.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Product Type</label>
        <select
          value={filters.productType}
          onChange={e => set('productType', e.target.value)}
          className={inputCls}
        >
          <option value="all">All Products</option>
          <option value="CDW">CDW</option>
          <option value="Excess">Excess / Deductible</option>
        </select>
      </div>

      <button
        onClick={() => onChange(INITIAL)}
        className="ml-auto text-sm text-slate-500 hover:text-slate-800 px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
      >
        Reset
      </button>
    </div>
  );
}

import { useState, useMemo } from 'react';
import records from './data/mockData';
import KPICard from './components/KPICard';
import RevenueChart from './components/RevenueChart';
import MarketChart from './components/MarketChart';
import ProductChart from './components/ProductChart';
import CorridorTable from './components/CorridorTable';
import PolicyTable from './components/PolicyTable';
import Filters from './components/Filters';

const INITIAL_FILTERS = {
  dateFrom: '2025-10-01',
  dateTo: '2026-03-25',
  sourceMarket: 'all',
  destinationMarket: 'all',
  productType: 'all',
};

function fmt(n) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
function fmtUSD(n) {
  return `$${fmt(n)}`;
}

export default function App() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const filtered = useMemo(() => {
    return records.filter(r => {
      if (r.bookingDate < filters.dateFrom || r.bookingDate > filters.dateTo) return false;
      if (filters.sourceMarket !== 'all' && r.sourceMarket !== filters.sourceMarket) return false;
      if (filters.destinationMarket !== 'all' && r.destinationMarket !== filters.destinationMarket) return false;
      // When filtering by product type, exclude records with a different product (including declined = null)
      if (filters.productType !== 'all' && r.productType !== filters.productType) return false;
      return true;
    });
  }, [filters]);

  const kpis = useMemo(() => {
    const confirmed = filtered.filter(r => r.status === 'confirmed');
    const cancelled = filtered.filter(r => r.status === 'cancelled');
    const declined = filtered.filter(r => r.status === 'declined');

    const grossBookings = confirmed.length + cancelled.length;
    const grossRevenue = [...confirmed, ...cancelled].reduce((s, r) => s + r.usdAmount, 0);
    const cancellationCount = cancelled.length;
    const cancellationValue = cancelled.reduce((s, r) => s + r.usdAmount, 0);
    const netBookings = confirmed.length;
    const netRevenue = confirmed.reduce((s, r) => s + r.usdAmount, 0);
    const total = filtered.length;

    // Attachment/opt-out rates only meaningful when productType filter is off
    // (declined records have no product type, so they're excluded when filtering by product)
    const hasProductFilter = filters.productType !== 'all';
    const attachmentRate = !hasProductFilter && total > 0 ? (grossBookings / total) * 100 : null;
    const optOutRate = !hasProductFilter && total > 0 ? (declined.length / total) * 100 : null;
    const atv = netBookings > 0 ? netRevenue / netBookings : 0;

    return {
      grossBookings, grossRevenue,
      cancellationCount, cancellationValue,
      netBookings, netRevenue,
      attachmentRate, optOutRate, atv,
    };
  }, [filtered, filters.productType]);

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-screen-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-tight">Insurance Link Performance</h1>
              <p className="text-xs text-slate-400">Car Rental · All values in USD</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
            Live · as of {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto px-6 py-6 space-y-5">
        {/* Filters */}
        <Filters filters={filters} onChange={setFilters} records={records} />

        {/* KPI Row 1 — Revenue */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Gross Revenue"
            value={fmtUSD(kpis.grossRevenue)}
            sub={`${fmt(kpis.grossBookings)} gross policies sold`}
            color="blue"
          />
          <KPICard
            label="Net Revenue"
            value={fmtUSD(kpis.netRevenue)}
            sub={`${fmt(kpis.netBookings)} active policies`}
            color="green"
          />
          <KPICard
            label="Cancellation Value"
            value={fmtUSD(kpis.cancellationValue)}
            sub={`${fmt(kpis.cancellationCount)} policies voided`}
            color="red"
          />
          <KPICard
            label="Avg Transaction Value"
            value={`$${kpis.atv.toFixed(2)}`}
            sub="per active policy (net)"
            color="indigo"
          />
        </div>

        {/* KPI Row 2 — Rates */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Gross Bookings"
            value={fmt(kpis.grossBookings)}
            sub="confirmed + cancelled"
            color="slate"
          />
          <KPICard
            label="Net Bookings"
            value={fmt(kpis.netBookings)}
            sub="active policies only"
            color="slate"
          />
          <KPICard
            label="Attachment Rate"
            value={kpis.attachmentRate !== null ? `${kpis.attachmentRate.toFixed(1)}%` : '—'}
            sub={kpis.attachmentRate !== null ? 'of total rental bookings' : 'N/A when filtering by product'}
            color="amber"
          />
          <KPICard
            label="Opt-out Rate"
            value={kpis.optOutRate !== null ? `${kpis.optOutRate.toFixed(1)}%` : '—'}
            sub={kpis.optOutRate !== null ? 'declined insurance offer' : 'N/A when filtering by product'}
            color="slate"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-3 gap-5">
          <div className="col-span-2">
            <RevenueChart data={filtered} />
          </div>
          <ProductChart data={filtered} />
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-2 gap-5">
          <MarketChart data={filtered} />
          <CorridorTable data={filtered} />
        </div>

        {/* Policy Lookup */}
        <PolicyTable data={filtered} />
      </main>
    </div>
  );
}

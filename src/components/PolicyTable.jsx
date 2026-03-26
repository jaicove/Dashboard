import { useState, useMemo } from 'react';

const PAGE_SIZE = 10;

const StatusBadge = ({ status }) =>
  status === 'confirmed' ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
      Active
    </span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
      Cancelled
    </span>
  );

const ProductBadge = ({ type }) =>
  type === 'CDW' ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">CDW</span>
  ) : (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-700">Excess</span>
  );

export default function PolicyTable({ data }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const policies = useMemo(() => {
    const q = search.toLowerCase();
    return data
      .filter(r => r.status !== 'declined')
      .filter(r => !q || (
        r.policyNumber?.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.sourceMarket.toLowerCase().includes(q) ||
        r.destinationMarket.toLowerCase().includes(q) ||
        r.productType?.toLowerCase().includes(q)
      ));
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(policies.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = policies.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-700">Policy Lookup</h2>
          <p className="text-xs text-slate-400 mt-0.5">{policies.length} policies — validate against REV</p>
        </div>
        <input
          type="text"
          placeholder="Search policy #, booking ID, market..."
          value={search}
          onChange={handleSearch}
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 w-72 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              {['Policy #', 'Booking ID', 'Date', 'Source', 'Destination', 'Product', 'Original Amt', 'USD Amt', 'FX Rate', 'Status'].map(h => (
                <th key={h} className="text-left px-5 py-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-5 py-10 text-center text-sm text-slate-400">
                  No policies match your search.
                </td>
              </tr>
            ) : paginated.map(r => (
              <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">{r.policyNumber}</td>
                <td className="px-5 py-3 font-mono text-xs text-slate-500 whitespace-nowrap">{r.id}</td>
                <td className="px-5 py-3 text-slate-600 whitespace-nowrap">{r.bookingDate}</td>
                <td className="px-5 py-3">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium">{r.sourceMarket}</span>
                </td>
                <td className="px-5 py-3">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium">{r.destinationMarket}</span>
                </td>
                <td className="px-5 py-3">
                  <ProductBadge type={r.productType} />
                </td>
                <td className="px-5 py-3 text-slate-600 whitespace-nowrap tabular-nums">
                  {r.originalAmount?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {r.currency}
                </td>
                <td className="px-5 py-3 font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                  ${r.usdAmount?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="px-5 py-3 text-slate-500 tabular-nums text-xs">
                  {r.exchangeRate?.toFixed(3)}
                </td>
                <td className="px-5 py-3">
                  <StatusBadge status={r.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>
          Showing {((currentPage - 1) * PAGE_SIZE) + 1}–{Math.min(currentPage * PAGE_SIZE, policies.length)} of {policies.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(1)}
            disabled={currentPage === 1}
            className="px-2 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            «
          </button>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            Previous
          </button>
          <span className="px-3 py-1 text-slate-700 font-medium">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            Next
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={currentPage === totalPages}
            className="px-2 py-1 rounded border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition-colors"
          >
            »
          </button>
        </div>
      </div>
    </div>
  );
}

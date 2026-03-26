const ACCENTS = {
  blue:   'border-l-blue-500',
  green:  'border-l-emerald-500',
  red:    'border-l-red-500',
  indigo: 'border-l-indigo-500',
  amber:  'border-l-amber-500',
  slate:  'border-l-slate-300',
};

export default function KPICard({ label, value, sub, color = 'blue' }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 border-l-4 ${ACCENTS[color]} p-5 shadow-sm`}>
      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

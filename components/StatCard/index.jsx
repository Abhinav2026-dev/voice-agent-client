'use client';

const ACCENTS = {
  blue: 'from-primary-500 to-primary-700',
  cyan: 'from-cyan-400 to-cyan-600',
  orange: 'from-orange-400 to-orange-600',
  slate: 'from-slate-400 to-slate-600'
};

function StatCard({ label, value, accent = 'blue', loading }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <span className={`h-9 w-1.5 shrink-0 rounded-full bg-gradient-to-b ${ACCENTS[accent] || ACCENTS.blue}`} />
      <div>
        <p className="text-3xl font-bold leading-none tracking-tight text-slate-900">{loading ? '—' : value}</p>
        <p className="mt-1.5 text-sm font-medium text-grey">{label}</p>
      </div>
    </div>
  );
}

export default StatCard;

'use client';

const TABS = [
  { key: 'completed', label: 'Completed', accent: 'text-cyan-700 border-cyan-600' },
  { key: 'active', label: 'Active', accent: 'text-orange-600 border-orange-500' },
  { key: 'declined', label: 'Not Connected', accent: 'text-slate-600 border-slate-500' }
];

function TabBar({ active, onChange, counts = {} }) {
  return (
    <div className="flex flex-wrap gap-1">
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 text-base font-semibold transition-colors ${
              isActive ? tab.accent : 'border-transparent text-grey hover:text-black'
            }`}
          >
            {tab.label}
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                isActive ? 'bg-current/10' : 'bg-gray-100 text-grey'
              }`}
            >
              {counts[tab.key] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default TabBar;

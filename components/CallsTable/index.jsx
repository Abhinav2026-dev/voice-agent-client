'use client';

import StatusBadge from '#/components/StatusBadge';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

function AvailabilityIcon({ available }) {
  if (!available) return <span className="text-grey">—</span>;
  return (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-cyan-50 text-cyan-700">
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
        <path
          fillRule="evenodd"
          d="M16.704 5.29a1 1 0 010 1.415l-7.004 7a1 1 0 01-1.414 0l-3.004-3a1 1 0 111.414-1.414l2.297 2.296 6.297-6.296a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
    </span>
  );
}

function CallsTable({ calls, selectedId, onSelect, loading }) {
  if (loading) {
    return <div className="flex h-48 items-center justify-center text-base text-grey">Loading calls…</div>;
  }

  if (!calls || calls.length === 0) {
    return <div className="flex h-48 items-center justify-center text-base text-grey">No calls to show.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-separate border-spacing-0 text-base">
        <thead>
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-grey">
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3">Name</th>
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3">Phone</th>
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3">Status</th>
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3">Requested</th>
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3 text-center">Transcript</th>
            <th className="sticky top-0 border-b border-gray-200 bg-slate-50 px-4 py-3 text-center">Recording</th>
          </tr>
        </thead>
        <tbody>
          {calls.map((call, i) => (
            <tr
              key={call.id}
              onClick={() => onSelect(call.id)}
              className={`cursor-pointer transition-colors hover:bg-primary-50 ${
                selectedId === call.id ? 'bg-primary-50' : i % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'
              }`}
            >
              <td className="border-b border-gray-100 px-4 py-3 font-medium text-slate-900">
                {[call.firstName, call.lastName].filter(Boolean).join(' ') || '—'}
              </td>
              <td className="border-b border-gray-100 px-4 py-3 text-grey">{call.phone}</td>
              <td className="border-b border-gray-100 px-4 py-3">
                <StatusBadge status={call.status} declineReason={call.declineReason} endedByAdmin={call.endedByAdmin} failureReason={call.failureReason} />
              </td>
              <td className="border-b border-gray-100 px-4 py-3 text-grey">{formatDate(call.createdAt)}</td>
              <td className="border-b border-gray-100 px-4 py-3 text-center">
                <AvailabilityIcon available={call.hasTranscript} />
              </td>
              <td className="border-b border-gray-100 px-4 py-3 text-center">
                <AvailabilityIcon available={call.hasAudio} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CallsTable;

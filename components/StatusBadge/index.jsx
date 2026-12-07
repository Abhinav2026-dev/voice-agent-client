'use client';

const STYLES = {
  completed: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  declined: 'bg-red-50 text-red-700 border-red-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  requested: 'bg-slate-100 text-slate-600 border-slate-200',
  dialing: 'bg-orange-50 text-orange-700 border-orange-200',
  ringing: 'bg-orange-50 text-orange-700 border-orange-200',
  in_call: 'bg-primary-50 text-primary-700 border-primary-200'
};

// Statuses the call can still move out of — these get a pulsing dot to read as "live".
const LIVE_STATUSES = new Set(['requested', 'dialing', 'ringing', 'in_call']);

// Twilio's specific reason for a "declined" call (see lib/live-status-poller.js on the server),
// shown instead of the generic "declined" so it's clear what actually happened.
const DECLINE_REASON_LABEL = {
  'no-answer': 'No Answer',
  busy: 'Busy',
  canceled: 'Canceled',
  failed: 'Failed',
  completed: 'Declined' // answered, but dropped almost instantly
};

function StatusBadge({ status, declineReason, endedByAdmin, failureReason }) {
  const classes = STYLES[status] || 'bg-slate-100 text-slate-600 border-slate-200';
  let label = String(status || '').replace('_', ' ');
  if (status === 'declined') {
    label = DECLINE_REASON_LABEL[declineReason] || 'Declined';
  }
  // The call was never placed: Twilio refused it, or it never got a final status in time.
  if (status === 'failed') label = 'Not Placed';
  if (endedByAdmin) label += ' — ended by admin';

  return (
    <span
      title={failureReason || undefined}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium capitalize ${classes}`}
    >
      {LIVE_STATUSES.has(status) && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />}
      {label}
    </span>
  );
}

export default StatusBadge;

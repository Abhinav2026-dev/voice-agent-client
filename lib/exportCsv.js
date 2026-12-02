function toCsvValue(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

const COLUMNS = [
  ['id', 'Call ID'],
  ['firstName', 'Name'],
  ['phone', 'Phone'],
  ['status', 'Status'],
  ['declineReason', 'Decline Reason'],
  ['endedByAdmin', 'Ended By Admin'],
  ['createdAt', 'Requested At'],
  ['completedAt', 'Completed At'],
  ['hasTranscript', 'Has Transcript'],
  ['hasAudio', 'Has Recording']
];

export function downloadCallsCsv(calls, filename = 'calls-export.csv') {
  const header = COLUMNS.map(([, label]) => toCsvValue(label)).join(',');
  const rows = (calls || []).map((call) => COLUMNS.map(([key]) => toCsvValue(call[key])).join(','));
  const csv = [header, ...rows].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

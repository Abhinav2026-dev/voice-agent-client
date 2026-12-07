// Spreadsheet apps run cells that start with = + - @ as formulas; a leading ' keeps them as text.
function toCsvValue(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function cellValue(v) {
  if (v === true) return 'Yes';
  if (v === false) return 'No';
  return v;
}

function labelFor(name) {
  const s = String(name || '').replace(/_/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const BASE_COLUMNS = [
  ['id', 'Call ID'],
  ['firstName', 'First Name'],
  ['lastName', 'Last Name'],
  ['company', 'Company'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['status', 'Status'],
  ['declineReason', 'Decline Reason'],
  ['failureReason', 'Failure Reason'],
  ['failureDetail', 'Failure Detail'],
  ['endedByAdmin', 'Ended By Admin'],
  ['createdAt', 'Requested At'],
  ['completedAt', 'Completed At'],
  ['durationSecs', 'Duration (s)'],
  ['callSuccessful', 'Call Successful'],
  ['summary', 'Summary']
];

export function downloadCallsCsv(calls, filename = 'calls-export.csv') {
  const rows = calls || [];
  // Columns come from the data itself, so a field added in ElevenLabs appears without a code change.
  const dataNames = [...new Set(rows.flatMap((c) => (c.collectedData || []).map((d) => d.name)))];
  const evalNames = [...new Set(rows.flatMap((c) => (c.evaluation || []).map((d) => d.name)))];
  const valueOf = (list, name) => (list || []).find((d) => d.name === name)?.value;

  const header = [
    ...BASE_COLUMNS.map(([, label]) => label),
    ...dataNames.map(labelFor),
    ...evalNames.map((n) => `Eval: ${labelFor(n)}`),
    'Survey Answers',
    'Has Transcript',
    'Has Recording'
  ];
  const lines = rows.map((c) =>
    [
      ...BASE_COLUMNS.map(([key]) => cellValue(c[key])),
      ...dataNames.map((n) => cellValue(valueOf(c.collectedData, n))),
      ...evalNames.map((n) => cellValue(valueOf(c.evaluation, n))),
      (c.survey || []).map(({ q, a }) => `${q}: ${a}`).join(' | '),
      cellValue(c.hasTranscript),
      cellValue(c.hasAudio)
    ]
      .map(toCsvValue)
      .join(',')
  );
  // The UTF-8 marker makes Excel read the file correctly, so names and curly quotes display properly.
  const csv = `﻿${[header.map(toCsvValue).join(','), ...lines].join('\r\n')}`;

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

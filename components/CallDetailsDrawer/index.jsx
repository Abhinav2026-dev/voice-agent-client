'use client';

import { useState } from 'react';
import useGetCallDetails from '#/hooks/useGetCallDetails';
import { getCallAudioUrl, endCall } from '#/lib/calls';
import StatusBadge from '#/components/StatusBadge';
import LiveTranscript from '#/components/LiveTranscript';

// Calls in any of these statuses are already over; nothing to end. "failed" is set by the
// voice-demo server when a call never got a final status in time (routes/callback.js).
const FINISHED_STATUSES = new Set(['completed', 'declined', 'failed']);

// The live transcript always shows while the call is in progress (anything the API returns
// as "transcript" then is only a snapshot of the first few lines), and after the call until
// the agent's own final transcript arrives and takes its place.
function showsLiveTranscript(call) {
  if (!FINISHED_STATUSES.has(call.status)) return true;
  return call.status === 'completed' && !call.transcript?.length;
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString();
}

function formatDuration(secs) {
  if (secs === null || secs === undefined) return '—';
  const m = Math.floor(secs / 60);
  const s = Math.round(secs % 60);
  return `${m}m ${s}s`;
}

function labelFor(name) {
  const s = String(name || '').replace(/_/g, ' ').trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatValue(v) {
  if (v === true) return 'Yes';
  if (v === false) return 'No';
  if (v === null || v === undefined || v === '') return '—';
  return String(v);
}

function initials(name) {
  if (!name) return '?';
  return name.trim().charAt(0).toUpperCase();
}

function downloadTranscript(call) {
  const lines = (call.transcript || []).map((turn) => `[${turn.role}] ${turn.message}`);
  const text = [`Call with ${call.firstName || call.phone}`, `Status: ${call.status}`, '', ...lines].join('\n');
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transcript-${call.id}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function CallDetailsDrawer({ callId, onClose }) {
  const { data: call, isLoading, error, mutate } = useGetCallDetails(callId);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState(null);

  const handleEndCall = async () => {
    if (!window.confirm('End this call now?')) return;
    setEnding(true);
    setEndError(null);
    try {
      await endCall(callId);
      await mutate();
    } catch (err) {
      setEndError(err.message);
    } finally {
      setEnding(false);
    }
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close call details"
        onClick={onClose}
        className="fixed inset-0 z-30 bg-slate-900/30 backdrop-blur-[1px]"
      />
      <aside className="fixed inset-y-0 right-0 z-40 w-full max-w-xl overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 bg-gradient-to-r from-primary-700 to-cyan-600 px-6 py-4 text-white">
          <h2 className="text-lg font-semibold">Call Details</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-white/80 hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          {isLoading && <p className="text-base text-grey">Loading…</p>}
          {error && <p className="text-base text-red-600">{error.message}</p>}

          {call && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-cyan-500 text-lg font-bold text-white">
                    {initials(call.firstName)}
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-900">
                      {[call.firstName, call.lastName].filter(Boolean).join(' ') || 'Unknown caller'}
                    </p>
                    {call.company && <p className="text-sm text-slate-700">{call.company}</p>}
                    <p className="text-sm text-grey">{call.phone}</p>
                    {call.email && <p className="break-all text-sm text-grey">{call.email}</p>}
                  </div>
                </div>
                <StatusBadge status={call.status} declineReason={call.declineReason} endedByAdmin={call.endedByAdmin} failureReason={call.failureReason} />
              </div>

              {call.failureReason && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <p className="font-semibold">{call.failureReason}</p>
                  {call.failureDetail && <p className="mt-1 text-xs text-red-600">Reason: {call.failureDetail}</p>}
                </div>
              )}

              <dl className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 bg-slate-50 p-4 text-sm">
                <div>
                  <dt className="text-grey">Requested</dt>
                  <dd className="font-medium text-slate-900">{formatDate(call.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-grey">Completed</dt>
                  <dd className="font-medium text-slate-900">{formatDate(call.completedAt)}</dd>
                </div>
                <div>
                  <dt className="text-grey">Duration</dt>
                  <dd className="font-medium text-slate-900">{formatDuration(call.durationSecs)}</dd>
                </div>
                <div>
                  <dt className="text-grey">Call Successful</dt>
                  <dd className="font-medium text-slate-900">
                    {call.callSuccessful === null || call.callSuccessful === undefined ? '—' : String(call.callSuccessful)}
                  </dd>
                </div>
              </dl>

              {!FINISHED_STATUSES.has(call.status) && (
                <div>
                  <button
                    type="button"
                    onClick={handleEndCall}
                    disabled={ending}
                    className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
                  >
                    {ending ? 'Ending…' : 'End Call'}
                  </button>
                  {endError && <p className="mt-1 text-sm text-red-600">{endError}</p>}
                </div>
              )}

              {showsLiveTranscript(call) && <LiveTranscript callId={call.id} callStatus={call.status} />}

              {call.summary && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-grey">Summary</h3>
                  <p className="rounded-lg border border-gray-200 bg-white p-3 text-sm leading-relaxed text-slate-800">
                    {call.summary}
                  </p>
                </div>
              )}

              {call.collectedData?.length > 0 && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-grey">Collected Data</h3>
                  <dl className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-3 text-sm">
                    {call.collectedData.map((item) => (
                      <div key={item.name} className="min-w-0" title={item.rationale || ''}>
                        <dt className="text-grey">{labelFor(item.name)}</dt>
                        <dd className="break-words font-medium text-slate-900">{formatValue(item.value)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {call.evaluation?.length > 0 && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-grey">Evaluation</h3>
                  <dl className="grid grid-cols-2 gap-4 rounded-lg border border-gray-200 p-3 text-sm">
                    {call.evaluation.map((item) => (
                      <div key={item.name} className="min-w-0" title={item.rationale || ''}>
                        <dt className="text-grey">{labelFor(item.name)}</dt>
                        <dd
                          className={`font-medium ${
                            item.value === 'success' ? 'text-green-700' : item.value === 'failure' ? 'text-red-600' : 'text-slate-900'
                          }`}
                        >
                          {formatValue(item.value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {call.survey?.length > 0 && (
                <details className="rounded-lg border border-gray-200 bg-white p-3 text-sm">
                  <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-grey">
                    Survey Answers ({call.survey.length})
                  </summary>
                  <dl className="mt-3 space-y-3">
                    {call.survey.map(({ q, a }) => (
                      <div key={q}>
                        <dt className="text-grey">{q}</dt>
                        <dd className="font-medium text-slate-900">{a}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}

              {call.hasAudio && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-grey">Recording</h3>
                  <div className="rounded-lg border border-gray-200 bg-slate-50 p-3">
                    {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
                    <audio controls className="w-full" src={getCallAudioUrl(call.conversationId)} />
                  </div>
                </div>
              )}

              {!showsLiveTranscript(call) && (
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-grey">Transcript</h3>
                    {call.transcript?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => downloadTranscript(call)}
                        className="text-xs font-semibold text-primary-600 hover:text-primary-800"
                      >
                        Download .txt
                      </button>
                    )}
                  </div>
                  {call.transcript?.length ? (
                    <ol className="space-y-2 rounded-lg border border-gray-200 bg-slate-50 p-3">
                      {call.transcript.map((turn, i) => (
                        // eslint-disable-next-line react/no-array-index-key
                        <li key={i} className={turn.role === 'agent' ? 'text-left' : 'text-right'}>
                          <span
                            className={`inline-block max-w-[85%] rounded-lg px-3 py-1.5 text-sm shadow-sm ${
                              turn.role === 'agent'
                                ? 'bg-white text-slate-800'
                                : 'bg-gradient-to-br from-primary-500 to-cyan-500 text-white'
                            }`}
                          >
                            {turn.message}
                          </span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-sm text-grey">No transcript yet.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default CallDetailsDrawer;

'use client';

import { useEffect, useRef } from 'react';
import useLiveTranscript from '#/hooks/useLiveTranscript';

const RINGING_STATUSES = new Set(['requested', 'dialing', 'ringing']);
// The call's own status (from the call details, refreshed every few seconds) is the authority on
// whether it is over, even if the live feed never heard that it ended.
const ENDED_STATUSES = new Set(['completed', 'declined', 'failed']);

// Consecutive lines from the same speaker read as one turn, like the post-call transcript.
// Text still being spoken (a partial) is attached to that speaker's latest turn, or opens a new one.
function toTurns(segments, partials) {
  const turns = [];
  segments.forEach((s) => {
    const last = turns[turns.length - 1];
    if (last && last.role === s.role) last.text = `${last.text} ${s.text}`;
    else turns.push({ key: s.id, role: s.role, text: s.text, pending: '' });
  });
  const lastRole = turns[turns.length - 1]?.role;
  const order = lastRole === 'user' ? ['user', 'agent'] : ['agent', 'user'];
  order.forEach((role) => {
    const text = partials?.[role];
    if (!text) return;
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.pending = text;
    else turns.push({ key: `partial-${role}`, role, text: '', pending: text });
  });
  return turns;
}

function statusLine(live, callStatus) {
  if (!live.connected && live.state === 'connecting') return { tone: 'muted', text: 'Connecting…' };
  if (!live.connected) return { tone: 'muted', text: 'Reconnecting…' };
  switch (live.state) {
    case 'disabled':
      return { tone: 'muted', text: 'Live transcript is turned off on the server (PUBLIC_BASE_URL is not set).' };
    case 'idle':
      if (RINGING_STATUSES.has(callStatus)) return { tone: 'muted', text: 'Starts when the call is answered.' };
      if (callStatus === 'in_call') return { tone: 'muted', text: 'Starting…' };
      return { tone: 'muted', text: 'No live transcript was captured for this call.' };
    case 'starting':
    case 'live':
      if (ENDED_STATUSES.has(callStatus)) return { tone: 'muted', text: 'Call ended. The final transcript will replace this shortly.' };
      return live.state === 'live' ? { tone: 'live', text: 'Live' } : { tone: 'muted', text: 'Starting…' };
    case 'stopped':
      return { tone: 'muted', text: 'Call ended. The final transcript will replace this shortly.' };
    case 'error':
      return { tone: 'error', text: live.error || 'Live transcript is unavailable.' };
    default:
      return { tone: 'muted', text: '' };
  }
}

function LiveTranscript({ callId, callStatus }) {
  const live = useLiveTranscript(callId);
  const listRef = useRef(null);
  const stickToBottom = useRef(true);
  // Once the call is over, words "still being spoken" are stale: show finished lines only.
  const turns = toTurns(live.segments, ENDED_STATUSES.has(callStatus) ? null : live.partials);
  const status = statusLine(live, callStatus);

  // Follow new lines, unless the admin has scrolled up to read something earlier.
  useEffect(() => {
    const el = listRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [live.segments, live.partials]);

  const handleScroll = () => {
    const el = listRef.current;
    if (el) stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
  };

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-grey">Live Transcript</h3>
        {status.tone === 'live' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
            Live
          </span>
        ) : (
          <span className={`text-right text-xs ${status.tone === 'error' ? 'text-red-600' : 'text-grey'}`}>{status.text}</span>
        )}
      </div>

      {turns.length > 0 ? (
        <ol
          ref={listRef}
          onScroll={handleScroll}
          aria-live="polite"
          className="max-h-96 space-y-2 overflow-y-auto rounded-lg border border-gray-200 bg-slate-50 p-3"
        >
          {turns.map((turn) => (
            <li key={turn.key} className={turn.role === 'agent' ? 'text-left' : 'text-right'}>
              <span className="mb-0.5 block text-[11px] font-medium uppercase tracking-wide text-grey">
                {turn.role === 'agent' ? 'Agent' : 'Prospect'}
              </span>
              <span
                className={`inline-block max-w-[85%] rounded-lg px-3 py-1.5 text-left text-sm shadow-sm ${
                  turn.role === 'agent' ? 'bg-white text-slate-800' : 'bg-gradient-to-br from-primary-500 to-cyan-500 text-white'
                }`}
              >
                {turn.text}
                {turn.pending && <span className="italic opacity-60">{`${turn.text ? ' ' : ''}${turn.pending}…`}</span>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-lg border border-dashed border-gray-200 bg-slate-50 p-3 text-sm text-grey">
          {status.tone === 'live' ? 'Listening…' : 'Nothing said yet.'}
        </p>
      )}
      <p className="mt-1.5 text-xs text-grey">
        Live speech-to-text from the phone line. The final transcript from the agent replaces it after the call.
      </p>
    </div>
  );
}

export default LiveTranscript;

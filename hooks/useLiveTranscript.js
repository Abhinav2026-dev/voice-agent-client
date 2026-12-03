'use client';

import { useEffect, useReducer } from 'react';
import { getLiveTranscriptSocketUrl } from '#/lib/calls';

// Live transcript of one call, pushed by the voice-demo server over a WebSocket while the
// call is in progress. Reconnects on its own; every (re)subscribe gets a full snapshot back,
// so nothing is lost or duplicated across a reconnect.
//
// state: connecting | disabled | idle | starting | live | stopped | error
// segments: final lines [{ id, role: 'agent' | 'user', text, at }], oldest first
// partials: { agent, user } text still being spoken (replaced as words arrive, '' when none)

const EMPTY = { connected: false, state: 'connecting', error: null, segments: [], partials: { agent: '', user: '' } };
const MAX_RETRY_MS = 10000;

function insertSegment(segments, segment) {
  if (segments.some((s) => s.id === segment.id)) return segments;
  let i = segments.length;
  while (i > 0 && segments[i - 1].at > segment.at) i -= 1;
  return [...segments.slice(0, i), segment, ...segments.slice(i)];
}

function reducer(live, action) {
  switch (action.type) {
    case 'reset':
      return EMPTY;
    case 'connected':
      return { ...live, connected: action.value };
    case 'snapshot':
      return {
        ...live,
        state: action.state,
        error: action.error,
        segments: action.segments || [],
        partials: { agent: '', user: '', ...action.partials }
      };
    case 'segment':
      return { ...live, segments: insertSegment(live.segments, action.segment) };
    case 'partial':
      return { ...live, partials: { ...live.partials, [action.role]: action.text } };
    case 'state':
      return { ...live, state: action.state, error: action.error };
    default:
      return live;
  }
}

function useLiveTranscript(callId, { enabled = true } = {}) {
  const [live, dispatch] = useReducer(reducer, EMPTY);

  useEffect(() => {
    dispatch({ type: 'reset' });
    if (!callId || !enabled) return undefined;

    let ws;
    let retryTimer;
    let attempt = 0;
    let stopped = false;

    const open = () => {
      ws = new WebSocket(getLiveTranscriptSocketUrl());

      ws.onopen = () => {
        attempt = 0;
        dispatch({ type: 'connected', value: true });
        ws.send(JSON.stringify({ type: 'subscribe', callId }));
      };

      ws.onmessage = (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        if (msg.callId && msg.callId !== callId) return;
        if (msg.type === 'snapshot') {
          dispatch({ type: 'snapshot', state: msg.state, error: msg.error, segments: msg.segments, partials: msg.partials });
        } else if (msg.type === 'segment') {
          dispatch({ type: 'segment', segment: msg.segment });
        } else if (msg.type === 'partial') {
          dispatch({ type: 'partial', role: msg.role, text: msg.text });
        } else if (msg.type === 'state') {
          dispatch({ type: 'state', state: msg.state, error: msg.error });
        } else if (msg.type === 'error') {
          dispatch({ type: 'state', state: 'error', error: msg.message });
        }
      };

      ws.onclose = () => {
        dispatch({ type: 'connected', value: false });
        if (stopped) return;
        const delay = Math.min(MAX_RETRY_MS, 1000 * 2 ** attempt);
        attempt += 1;
        retryTimer = setTimeout(open, delay);
      };
    };

    open();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      ws?.close();
    };
  }, [callId, enabled]);

  return live;
}

export default useLiveTranscript;

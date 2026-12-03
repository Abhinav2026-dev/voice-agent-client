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
const SILENCE_LIMIT_MS = 75000; // the server sends at least a ping every 30 s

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
    let silenceTimer;
    let attempt = 0;
    let stopped = false;

    // The server sends something at least every 30 s (a "ping" if nothing else). A connection
    // that goes quiet for longer has died without closing (laptop asleep, network change), so
    // close it to trigger the normal reconnect instead of showing stale text as live.
    const resetSilenceTimer = (socket) => {
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => socket.close(), SILENCE_LIMIT_MS);
    };

    const open = () => {
      const socket = new WebSocket(getLiveTranscriptSocketUrl());
      ws = socket;

      // Every handler checks `stopped`: after cleanup, a closing old socket must not change state.
      socket.onopen = () => {
        if (stopped) return;
        attempt = 0;
        dispatch({ type: 'connected', value: true });
        socket.send(JSON.stringify({ type: 'subscribe', callId }));
        resetSilenceTimer(socket);
      };

      socket.onmessage = (event) => {
        if (stopped) return;
        resetSilenceTimer(socket);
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

      socket.onclose = () => {
        if (stopped) return;
        clearTimeout(silenceTimer);
        dispatch({ type: 'connected', value: false });
        const delay = Math.min(MAX_RETRY_MS, 1000 * 2 ** attempt);
        attempt += 1;
        retryTimer = setTimeout(open, delay);
      };
    };

    open();
    return () => {
      stopped = true;
      clearTimeout(retryTimer);
      clearTimeout(silenceTimer);
      ws?.close();
    };
  }, [callId, enabled]);

  return live;
}

export default useLiveTranscript;

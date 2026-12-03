import baseApi, { baseApiOptions } from './baseApi';
import { ENDPOINTS } from './endpoints';

export const getCalls = async (params, cancelToken) => {
  try {
    const response = await baseApi.get(ENDPOINTS.CALLS, { params, cancelToken });
    return response;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error?.message);
  }
};

export const getCallsForExport = async (params) => {
  try {
    const response = await baseApi.get(`${ENDPOINTS.CALLS}/export`, { params });
    return response.data;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error?.message);
  }
};

export const getCallById = async (id, signal) => {
  try {
    const response = await baseApi.get(`${ENDPOINTS.CALLS}/${id}`, { signal });
    return response;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error?.message);
  }
};

// The recording is served by the voice-demo server directly (not under /admin), so this
// is a URL to drop straight into an <audio> element, not another baseApi call.
export const getCallAudioUrl = (conversationId) =>
  `${baseApiOptions.baseURL}/conversations/${conversationId}/audio`;

// WebSocket on the same voice-demo server that pushes the live, in-call transcript
// (see voice-agent-demo/lib/live-transcript-ws.js). http(s) becomes ws(s).
export const getLiveTranscriptSocketUrl = () =>
  `${String(process.env.NEXT_PUBLIC_API_BASE_URL || '').replace(/^http/, 'ws')}/ws/live-transcripts`;

export const endCall = async (id) => {
  try {
    const response = await baseApi.post(`${ENDPOINTS.CALLS}/${id}/end`);
    return response;
  } catch (error) {
    throw new Error(error?.response?.data?.message || error?.message);
  }
};

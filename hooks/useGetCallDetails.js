import { getCallById } from '#/lib/calls';
import useSWR from 'swr';

const LIVE_STATUSES = new Set(['requested', 'dialing', 'ringing', 'in_call']);
const JUST_ENDED_MS = 10 * 60 * 1000;

// Keep the drawer current while the call can still change: its status while it is live
// (matches the server's Twilio status check), then the summary and final transcript,
// which ElevenLabs delivers shortly after the call ends. Finished calls are not polled.
//
// SWR works this out once when the drawer opens, usually before the first response has
// arrived, and only asks again after a poll it has scheduled. So "no data yet" must keep
// polling: returning 0 there means SWR never polls at all and the drawer freezes on its
// first response (e.g. a call stuck at "Ringing").
function refreshIntervalFor(response) {
  const call = response?.data;
  if (!call) return 3000;
  if (LIVE_STATUSES.has(call.status)) return 3000;
  const endedAt = Date.parse(call.completedAt || '');
  const justEnded = Number.isFinite(endedAt) && Date.now() - endedAt < JUST_ENDED_MS;
  if (call.status === 'completed' && !call.transcript?.length && justEnded) return 5000;
  return 0;
}

function useGetCallDetails(id) {
  const { data, isLoading, error, mutate } = useSWR(id ? ['api/admin/calls', id] : null, () => getCallById(id), {
    revalidateOnFocus: false,
    refreshInterval: refreshIntervalFor
  });

  return { data: data?.data, isLoading, error, mutate };
}

export default useGetCallDetails;

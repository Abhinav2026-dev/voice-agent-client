import { getCalls } from '#/lib/calls';
import useSWR from 'swr';

// Completed calls are done changing (barring a transcript arriving slightly late) — no need to
// poll them as aggressively as calls that can still move through ringing/in_call/declined within
// seconds. lib/live-status-poller.js checks Twilio every few seconds, so match that for those.
const REFRESH_INTERVAL_MS = {
  active: 3000,
  declined: 3000,
  completed: 20000
};

export const PAGE_SIZE = 25;

function useGetCalls({ status, page = 1, search = '' } = {}) {
  const refreshInterval = REFRESH_INTERVAL_MS[status] ?? 3000;
  const params = { status, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, ...(search && { q: search }) };
  const { data, isLoading, error, mutate } = useSWR(['api/admin/calls', params], () => getCalls(params), {
    revalidateOnFocus: false,
    refreshInterval
  });

  // count is the TOTAL matching rows across all pages (from X-Total-Count), not just
  // this page's length — CallsPage uses it to work out how many pages there are.
  if (data) {
    return { data: data.data, isLoading, error, count: Number(data.headers['x-total-count']), mutate };
  }
  return { data: undefined, isLoading, error, count: 0, mutate };
}

export default useGetCalls;

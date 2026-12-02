import useSWR from 'swr';
import { getCalls } from '#/lib/calls';

// One tiny request per tab (limit=1) just to read X-Total-Count — cheap way to get
// all three tab counts for the stat cards without fetching full pages of rows.
const STATUSES = ['completed', 'active', 'declined'];

async function fetchCounts() {
  const results = await Promise.all(STATUSES.map((status) => getCalls({ status, limit: 1, offset: 0 })));
  return results.reduce((acc, res, i) => {
    acc[STATUSES[i]] = Number(res.headers['x-total-count']) || 0;
    return acc;
  }, {});
}

function useCallCounts() {
  const { data, isLoading } = useSWR('call-counts', fetchCounts, {
    refreshInterval: 5000,
    revalidateOnFocus: false
  });

  const completed = data?.completed ?? 0;
  const active = data?.active ?? 0;
  const declined = data?.declined ?? 0;

  return { completed, active, declined, total: completed + active + declined, isLoading };
}

export default useCallCounts;

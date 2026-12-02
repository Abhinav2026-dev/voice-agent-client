import { getCallById } from '#/lib/calls';
import useSWR from 'swr';

function useGetCallDetails(id) {
  const { data, isLoading, error, mutate } = useSWR(id ? ['api/admin/calls', id] : null, () => getCallById(id), {
    revalidateOnFocus: false
  });

  return { data: data?.data, isLoading, error, mutate };
}

export default useGetCallDetails;

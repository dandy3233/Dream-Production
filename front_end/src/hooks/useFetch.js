import { useQuery } from '@tanstack/react-query';

export const useFetch = (fetcher, deps = [], options = {}) => {
  const { queryKey, enabled = true, ...rest } = options;
  const key = queryKey || ['fetch', fetcher.toString(), ...deps];

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const res = await fetcher();
      return res?.data ?? res;
    },
    enabled,
    ...rest,
  });

  return {
    data: data ?? null,
    loading: isLoading,
    error: error ? error.response?.data?.message || error.message : null,
    refetch,
  };
};

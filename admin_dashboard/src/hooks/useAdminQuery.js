import { useQuery, useQueryClient } from '@tanstack/react-query';

export function useAdminQuery(queryKey, queryFn, options = {}) {
  const queryClient = useQueryClient();
  const result = useQuery({
    queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
    queryFn,
    ...options,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
    });

  return {
    ...result,
    loading: result.isLoading,
    invalidate,
  };
}

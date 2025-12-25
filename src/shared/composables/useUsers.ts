import { useQuery } from '@tanstack/vue-query'

import { Users } from '@/api/services'

export function useAllUsers() {
  const {
    data: users,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['users', 'all'],
    queryFn: () => Users.getAllUsers(),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    users,
    isLoading,
    error,
    refetch,
  }
}

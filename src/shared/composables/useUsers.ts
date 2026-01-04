import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import { useQuery } from '@tanstack/vue-query'

import { Users } from '@/api/services'

export function useUser(userId: string | Ref<string> | ComputedRef<string | undefined>) {
  const userIdValue = computed(() => typeof userId === 'string' ? userId : userId.value)

  const {
    data: user,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['users', userIdValue],
    queryFn: () => {
      const id = userIdValue.value
      if (!id) {
        throw new Error('User ID is required')
      }
      return Users.getUserById(id)
    },
    enabled: computed(() => !!userIdValue.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    user,
    isLoading,
    error,
    refetch,
  }
}

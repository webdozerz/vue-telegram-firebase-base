import { watch } from 'vue'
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

  // Логирование состояния загрузки
  watch(isLoading, (loading) => {
    console.log('[useAllUsers] 🔄 Состояние загрузки изменилось:', {
      isLoading: loading,
      hasUsers: !!users.value,
      usersCount: users.value?.length ?? 0,
    })
  })

  // Логирование полученных пользователей
  watch(users, (newUsers) => {
    if (newUsers) {
      console.log('[useAllUsers] ✅ Пользователи получены:', {
        totalUsers: newUsers.length,
        usersWithProjects: newUsers.filter(u => (u.projects_count ?? 0) > 0).length,
        projectsCounts: newUsers.map(u => ({
          id: u.id,
          displayName: u.display_name || u.username || 'N/A',
          projectsCount: u.projects_count ?? 0,
        })),
      })
    }
  })

  // Логирование ошибок
  watch(error, (err) => {
    if (err) {
      console.error('[useAllUsers] ❌ Ошибка при получении пользователей:', {
        error: err,
        errorMessage: err instanceof Error ? err.message : String(err),
        errorCode: (err as any)?.code,
        errorName: err instanceof Error ? err.name : undefined,
        errorStack: err instanceof Error ? err.stack : undefined,
      })
    }
  })

  return {
    users,
    isLoading,
    error,
    refetch,
  }
}

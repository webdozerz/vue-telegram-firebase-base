import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { getAuth } from 'firebase/auth'

import Favorites from '@/api/services/users/favorites'
import { showSuccess } from '@/shared/utils/toast-helper/toastHelper'

/**
 * Получить список избранных проектов пользователя
 */
export function useFavorites(userId?: string | Ref<string | undefined> | ComputedRef<string | undefined>) {
  const queryClient = useQueryClient()
  const auth = getAuth()

  const userIdValue = computed(() => {
    if (userId !== undefined) {
      return typeof userId === 'string' ? userId : userId.value
    }
    return auth.currentUser?.uid
  })

  const {
    data: favorites,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['favorites', userIdValue],
    queryFn: () => {
      const id = userIdValue.value
      if (!id) {
        throw new Error('User ID is required')
      }
      return Favorites.getUserFavorites(id)
    },
    enabled: computed(() => !!userIdValue.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const addMutation = useMutation({
    mutationFn: (projectId: string) => {
      const id = userIdValue.value
      if (!id) {
        throw new Error('User ID is required')
      }
      return Favorites.addFavorite(id, projectId)
    },
    onSuccess: (_data, projectId) => {
      const id = userIdValue.value
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['favorites', id] })
        queryClient.invalidateQueries({ queryKey: ['favorites', 'check', id, projectId] })
      }
      showSuccess('favorites.added')
    },
  })

  const removeMutation = useMutation({
    mutationFn: (projectId: string) => {
      const id = userIdValue.value
      if (!id) {
        throw new Error('User ID is required')
      }
      return Favorites.removeFavorite(id, projectId)
    },
    onSuccess: (_data, projectId) => {
      const id = userIdValue.value
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['favorites', id] })
        queryClient.invalidateQueries({ queryKey: ['favorites', 'check', id, projectId] })
      }
      showSuccess('favorites.removed')
    },
  })

  return {
    favorites,
    isLoading,
    error,
    refetch,
    addFavorite: addMutation.mutate,
    addFavoriteAsync: addMutation.mutateAsync,
    removeFavorite: removeMutation.mutate,
    removeFavoriteAsync: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
  }
}

/**
 * Проверить, находится ли проект в избранном
 */
export function useIsFavorite(projectId: string | Ref<string> | ComputedRef<string>) {
  const auth = getAuth()
  const projectIdValue = computed(() => typeof projectId === 'string' ? projectId : projectId.value)
  const userId = computed(() => auth.currentUser?.uid)

  const {
    data: isFavorite,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['favorites', 'check', userId, projectIdValue],
    queryFn: () => {
      const id = userId.value
      const pid = projectIdValue.value
      if (!id || !pid) {
        return false
      }
      return Favorites.isFavorite(id, pid)
    },
    enabled: computed(() => !!userId.value && !!projectIdValue.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    isFavorite: computed(() => isFavorite.value ?? false),
    isLoading,
    error,
    refetch,
  }
}

import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { getAuth } from 'firebase/auth'

import { Projects, Ratings } from '@/api/services'
import { showSuccess } from '@/shared/utils/toast-helper/toastHelper'

/**
 * Получить информацию о рейтинге проекта и оценке текущего пользователя
 */
export function useProjectRating(projectId: string | Ref<string> | ComputedRef<string>) {
  const auth = getAuth()
  const projectIdValue = computed(() => typeof projectId === 'string' ? projectId : projectId.value)
  const currentUserId = computed(() => auth.currentUser?.uid)

  // Получаем проект для проверки владельца
  const { data: project } = useQuery({
    queryKey: ['projects', projectIdValue],
    queryFn: () => {
      const id = projectIdValue.value
      if (!id) {
        throw new Error('Project ID is required')
      }
      return Projects.getProjectById(id)
    },
    enabled: computed(() => !!projectIdValue.value),
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  })

  // Получаем оценку текущего пользователя
  const { data: userRating, isLoading: isRatingLoading } = useQuery({
    queryKey: ['ratings', projectIdValue, currentUserId],
    queryFn: () => {
      const id = projectIdValue.value
      const userId = currentUserId.value
      if (!id || !userId) {
        return null
      }
      return Ratings.getUserRating(id, userId)
    },
    enabled: computed(() => !!projectIdValue.value && !!currentUserId.value),
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  })

  // Проверяем, может ли пользователь голосовать
  const canRate = computed(() => {
    if (!currentUserId.value || !project.value) {
      return false
    }
    // Не может голосовать за свой проект (только если есть владелец)
    if (project.value.owner_id && project.value.owner_id === currentUserId.value) {
      return false
    }
    // Не может голосовать, если уже поставил оценку
    if (userRating.value) {
      return false
    }
    return true
  })

  // Проверяем, является ли пользователь владельцем проекта
  const isOwner = computed(() => {
    return currentUserId.value && project.value && project.value.owner_id && project.value.owner_id === currentUserId.value
  })

  // Проверяем, поставил ли пользователь оценку
  const hasRated = computed(() => !!userRating.value)

  return {
    userRating,
    canRate,
    isOwner,
    hasRated,
    isLoading: isRatingLoading,
  }
}

/**
 * Mutation для создания/удаления оценки проекта
 */
export function useRateProject() {
  const queryClient = useQueryClient()
  const auth = getAuth()

  const rateMutation = useMutation({
    mutationFn: async ({ projectId, action }: { projectId: string, action: 'rate' | 'unrate' }) => {
      const userId = auth.currentUser?.uid
      if (!userId) {
        throw new Error('User not authenticated')
      }

      if (action === 'rate') {
        return await Ratings.createRating(projectId, userId)
      }
      else {
        await Ratings.deleteRating(projectId, userId)
        return null
      }
    },
    onSuccess: (_data, variables) => {
      const userId = auth.currentUser?.uid

      // Показываем тост об успехе
      if (variables.action === 'rate') {
        showSuccess('project.detail.ratingSuccess')
      }
      else if (variables.action === 'unrate') {
        showSuccess('project.detail.ratingRemoved')
      }

      // Инвалидируем кэш оценки пользователя (конкретный ключ с userId)
      if (userId) {
        queryClient.invalidateQueries({ queryKey: ['ratings', variables.projectId, userId] })
      }
      // Также инвалидируем все запросы рейтингов для этого проекта (на случай других запросов)
      queryClient.invalidateQueries({ queryKey: ['ratings', variables.projectId] })
      // Инвалидируем кэш проекта для обновления счетчиков
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] })
      // Инвалидируем общий список проектов
      queryClient.invalidateQueries({ queryKey: ['projects', 'all'] })
    },
    onError: (error) => {
      console.error('[Ratings] ❌ Ошибка при оценке проекта:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
    },
  })

  return {
    rateProject: (projectId: string) => rateMutation.mutate({ projectId, action: 'rate' }),
    unrateProject: (projectId: string) => rateMutation.mutate({ projectId, action: 'unrate' }),
    toggleRating: (projectId: string, hasRated: boolean) => {
      rateMutation.mutate({ projectId, action: hasRated ? 'unrate' : 'rate' })
    },
    isPending: rateMutation.isPending,
    error: rateMutation.error,
  }
}

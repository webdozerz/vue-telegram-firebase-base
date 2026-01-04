import type { ComputedRef, Ref } from 'vue'
import { computed, watch } from 'vue'
import type { InfiniteData } from '@tanstack/vue-query'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { getAuth } from 'firebase/auth'
import type { QueryDocumentSnapshot } from 'firebase/firestore'

import { Comments } from '@/api/services'
import type { IComment, IPaginatedResponse } from '@/api/services/projects/types'
import { showError, showSuccess } from '@/shared/utils/toast-helper/toastHelper'

/**
 * Получить комментарии проекта с пагинацией
 */
export function useProjectComments(projectId: string | Ref<string> | ComputedRef<string>) {
  const projectIdValue = computed(() => typeof projectId === 'string' ? projectId : projectId.value)

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<IPaginatedResponse<IComment>, Error, InfiniteData<IPaginatedResponse<IComment>>, (string | number)[], QueryDocumentSnapshot | null>({
    queryKey: ['comments', projectIdValue],
    queryFn: async ({ pageParam }) => {
      const id = projectIdValue.value
      if (!id) {
        console.error('[Comments] ❌ Project ID is required')
        throw new Error('Project ID is required')
      }

      console.log('[Comments] 🔄 Начало загрузки комментариев:', {
        projectId: id,
        pageParam: pageParam ? 'exists' : 'null',
      })

      try {
        const result = await Comments.getComments(id, {
          limit: 20,
          startAfter: pageParam || null,
        })

        console.log('[Comments] ✅ Комментарии успешно загружены:', {
          projectId: id,
          commentsCount: result.data.length,
          hasMore: result.hasMore,
        })

        return result
      }
      catch (err) {
        console.error('[Comments] ❌ Ошибка при загрузке комментариев:', {
          projectId: id,
          error: err,
          errorMessage: err instanceof Error ? err.message : String(err),
          errorStack: err instanceof Error ? err.stack : undefined,
        })
        throw err
      }
    },
    initialPageParam: null as QueryDocumentSnapshot | null,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.lastDoc : undefined
    },
    enabled: computed(() => !!projectIdValue.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  // Логирование ошибок при их изменении
  watch(error, (newError) => {
    if (newError) {
      console.error('[Comments] ❌ Ошибка в useProjectComments:', {
        projectId: projectIdValue.value,
        error: newError,
        errorMessage: newError.message,
        errorStack: newError.stack,
      })
    }
  }, { immediate: true })

  const comments = computed(() => {
    return data.value?.pages.flatMap((page: IPaginatedResponse<IComment>) => page.data) || []
  })

  return {
    comments,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  }
}

/**
 * Получить ответы на комментарий
 */
export function useCommentReplies(
  projectId: string | Ref<string> | ComputedRef<string>,
  parentId: string | Ref<string> | ComputedRef<string>,
) {
  const projectIdValue = computed(() => typeof projectId === 'string' ? projectId : projectId.value)
  const parentIdValue = computed(() => typeof parentId === 'string' ? parentId : parentId.value)

  const {
    data: replies,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['comments', projectIdValue, 'replies', parentIdValue],
    queryFn: async () => {
      const pid = projectIdValue.value
      const parent = parentIdValue.value
      if (!pid || !parent) {
        console.error('[Comments] ❌ Project ID and Parent ID are required:', { pid, parent })
        throw new Error('Project ID and Parent ID are required')
      }

      console.log('[Comments] 🔄 Начало загрузки ответов на комментарий:', {
        projectId: pid,
        parentId: parent,
      })

      try {
        const result = await Comments.getCommentReplies(pid, parent)
        console.log('[Comments] ✅ Ответы успешно загружены:', {
          projectId: pid,
          parentId: parent,
          repliesCount: result.length,
        })
        return result
      }
      catch (err) {
        console.error('[Comments] ❌ Ошибка при загрузке ответов:', {
          projectId: pid,
          parentId: parent,
          error: err,
          errorMessage: err instanceof Error ? err.message : String(err),
          errorStack: err instanceof Error ? err.stack : undefined,
        })
        throw err
      }
    },
    enabled: computed(() => !!projectIdValue.value && !!parentIdValue.value),
    staleTime: 1 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  })

  // Логирование ошибок при их изменении
  watch(error, (newError) => {
    if (newError) {
      console.error('[Comments] ❌ Ошибка в useCommentReplies:', {
        projectId: projectIdValue.value,
        parentId: parentIdValue.value,
        error: newError,
        errorMessage: newError.message,
        errorStack: newError.stack,
      })
    }
  }, { immediate: true })

  return {
    replies,
    isLoading,
    error,
    refetch,
  }
}

/**
 * Mutation для создания комментария
 */
export function useCreateComment() {
  const queryClient = useQueryClient()
  const auth = getAuth()

  const createMutation = useMutation({
    mutationFn: async ({ projectId, content, parentId }: { projectId: string, content: string, parentId?: string | null }) => {
      const userId = auth.currentUser?.uid
      if (!userId) {
        throw new Error('User not authenticated')
      }

      if (!content.trim() || content.trim().length < 2) {
        throw new Error('Comment must be at least 2 characters')
      }

      if (content.trim().length > 1000) {
        throw new Error('Comment must be less than 1000 characters')
      }

      return await Comments.createComment(projectId, userId, content.trim(), parentId)
    },
    onSuccess: (_data, variables) => {
      showSuccess('project.comments.createSuccess')

      // Инвалидируем кэш комментариев проекта
      queryClient.invalidateQueries({ queryKey: ['comments', variables.projectId] })

      // Если это ответ, инвалидируем кэш ответов родителя
      if (variables.parentId) {
        queryClient.invalidateQueries({ queryKey: ['comments', variables.projectId, 'replies', variables.parentId] })
      }

      // Инвалидируем кэш проекта для обновления счетчика комментариев
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] })
    },
    onError: (error) => {
      console.error('[Comments] ❌ Ошибка при создании комментария:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      showError(error instanceof Error ? error.message : 'project.comments.createError')
    },
  })

  return {
    createComment: createMutation.mutate,
    createCommentAsync: createMutation.mutateAsync,
    isPending: createMutation.isPending,
    error: createMutation.error,
  }
}

/**
 * Mutation для обновления комментария
 */
export function useUpdateComment() {
  const queryClient = useQueryClient()

  const updateMutation = useMutation({
    mutationFn: async ({ projectId, commentId, content }: { projectId: string, commentId: string, content: string }) => {
      if (!content.trim() || content.trim().length < 2) {
        throw new Error('Comment must be at least 2 characters')
      }

      if (content.trim().length > 1000) {
        throw new Error('Comment must be less than 1000 characters')
      }

      return await Comments.updateComment(projectId, commentId, content.trim())
    },
    onSuccess: (_data, variables) => {
      showSuccess('project.comments.updateSuccess')

      // Инвалидируем кэш комментариев проекта
      queryClient.invalidateQueries({ queryKey: ['comments', variables.projectId] })
    },
    onError: (error) => {
      console.error('[Comments] ❌ Ошибка при обновлении комментария:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      showError(error instanceof Error ? error.message : 'project.comments.updateError')
    },
  })

  return {
    updateComment: updateMutation.mutate,
    updateCommentAsync: updateMutation.mutateAsync,
    isPending: updateMutation.isPending,
    error: updateMutation.error,
  }
}

/**
 * Mutation для удаления комментария
 */
export function useDeleteComment() {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: async ({ projectId, commentId }: { projectId: string, commentId: string }) => {
      await Comments.deleteComment(projectId, commentId)
    },
    onSuccess: (_data, variables) => {
      showSuccess('project.comments.deleteSuccess')

      // Инвалидируем кэш комментариев проекта
      queryClient.invalidateQueries({ queryKey: ['comments', variables.projectId] })

      // Инвалидируем кэш проекта для обновления счетчика комментариев
      queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] })
    },
    onError: (error) => {
      console.error('[Comments] ❌ Ошибка при удалении комментария:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      showError(error instanceof Error ? error.message : 'project.comments.deleteError')
    },
  })

  return {
    deleteComment: deleteMutation.mutate,
    deleteCommentAsync: deleteMutation.mutateAsync,
    isPending: deleteMutation.isPending,
    error: deleteMutation.error,
  }
}

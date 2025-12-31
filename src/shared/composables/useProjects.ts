import type { ComputedRef, Ref } from 'vue'
import { computed } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { getAuth } from 'firebase/auth'

import { Projects } from '@/api/services'
import type { ICreateProject, IUpdateProject } from '@/api/services/projects/types'

export function useAllProjects() {
  const {
    data: projects,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', 'all'],
    queryFn: () => Projects.getAllProjects(),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    projects,
    isLoading,
    error,
    refetch,
  }
}

export function useTopProjectsByRating() {
  const {
    data: projects,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', 'top-by-rating'],
    queryFn: () => Projects.getTopProjectsByRating(),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    projects,
    isLoading,
    error,
    refetch,
  }
}

export function useProject(id: string | Ref<string> | ComputedRef<string>) {
  const projectId = computed(() => typeof id === 'string' ? id : id.value)

  const {
    data: project,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', projectId],
    queryFn: () => {
      const projectIdValue = projectId.value
      if (!projectIdValue) {
        throw new Error('Project ID is required')
      }
      return Projects.getProjectById(projectIdValue)
    },
    enabled: computed(() => !!projectId.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  return {
    project,
    isLoading,
    error,
    refetch,
  }
}

export function useProjects(ownerId?: string | Ref<string | undefined> | ComputedRef<string | undefined>) {
  const queryClient = useQueryClient()
  const auth = getAuth()

  // Используем Firebase Auth UID, если ownerId не передан
  const ownerIdValue = computed(() => {
    if (ownerId !== undefined) {
      return typeof ownerId === 'string' ? ownerId : ownerId.value
    }
    // Если ownerId не передан, используем текущего пользователя Firebase Auth
    return auth.currentUser?.uid
  })

  const {
    data: projects,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', ownerIdValue],
    queryFn: () => {
      const id = ownerIdValue.value
      if (!id) {
        throw new Error('Owner ID is required')
      }
      return Projects.getUserProjects(id)
    },
    enabled: computed(() => !!ownerIdValue.value),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const createMutation = useMutation({
    mutationFn: (data: ICreateProject) => {
      console.log('[Projects] 🔄 Mutation: создание проекта через useProjects:', {
        data,
        ownerId: ownerIdValue.value,
        currentUser: auth.currentUser?.uid,
      })
      return Projects.createProject(data)
    },
    onSuccess: (data) => {
      console.log('[Projects] ✅ Mutation: проект успешно создан:', {
        projectId: data.id,
        title: data.title,
        ownerId: ownerIdValue.value,
      })
      const id = ownerIdValue.value
      if (id) {
        console.log('[Projects] 🔄 Инвалидация кэша для ownerId:', id)
        queryClient.invalidateQueries({ queryKey: ['projects', id] })
      }
      // Инвалидируем общий список проектов
      console.log('[Projects] 🔄 Инвалидация общего списка проектов после создания проекта')
      queryClient.invalidateQueries({ queryKey: ['projects', 'all'] })
      // Инвалидируем кэш пользователей, так как projects_count мог измениться
      console.log('[Projects] 🔄 Инвалидация кэша пользователей после создания проекта')
      queryClient.invalidateQueries({ queryKey: ['users', 'all'] })
    },
    onError: (error, variables) => {
      console.error('[Projects] ❌ Mutation: ошибка при создании проекта:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorCode: (error as any)?.code,
        errorName: error instanceof Error ? error.name : undefined,
        errorStack: error instanceof Error ? error.stack : undefined,
        variables,
        ownerId: ownerIdValue.value,
        currentUser: auth.currentUser?.uid,
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: IUpdateProject }) =>
      Projects.updateProject(id, data),
    onSuccess: () => {
      const id = ownerIdValue.value
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['projects', id] })
      }
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => Projects.deleteProject(id),
    onSuccess: () => {
      const id = ownerIdValue.value
      if (id) {
        queryClient.invalidateQueries({ queryKey: ['projects', id] })
      }
      // Инвалидируем общий список проектов
      queryClient.invalidateQueries({ queryKey: ['projects', 'all'] })
      // Инвалидируем кэш пользователей, так как projects_count мог измениться
      queryClient.invalidateQueries({ queryKey: ['users', 'all'] })
    },
  })

  return {
    projects,
    isLoading,
    error,
    refetch,
    createProject: createMutation.mutate,
    createProjectAsync: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateProject: updateMutation.mutate,
    updateProjectAsync: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    deleteProject: deleteMutation.mutate,
    deleteProjectAsync: deleteMutation.mutateAsync,
    isDeleting: deleteMutation.isPending,
  }
}

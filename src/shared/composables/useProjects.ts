import type { ComputedRef, Ref } from 'vue'
import { computed, ref, watch } from 'vue'
import type { InfiniteData } from '@tanstack/vue-query'
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { useDebounceFn } from '@vueuse/core'
import { getAuth } from 'firebase/auth'
import type { QueryDocumentSnapshot } from 'firebase/firestore'

import { Projects } from '@/api/services'
import type {
  ICreateProject,
  IPaginatedResponse,
  IProject,
  ISearchFilters,
  IUpdateProject,
  TSortDirection,
  TSortOrder,
} from '@/api/services/projects/types'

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

/**
 * Получить недавно добавленные проекты с ограничением количества
 */
export function useRecentProjects(limit = 5) {
  const {
    data,
    isLoading,
    isFetched,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', 'recent', limit],
    queryFn: () => Projects.getAllProjectsPaginated({ limit }),
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const projects = computed(() => {
    return data.value?.data || []
  })

  return {
    projects,
    isLoading,
    isFetched,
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
      // Инвалидируем недавно добавленные проекты
      console.log('[Projects] 🔄 Инвалидация кэша недавно добавленных проектов')
      queryClient.invalidateQueries({ queryKey: ['projects', 'recent'] })
      // Инвалидируем топ проекты по рейтингу
      console.log('[Projects] 🔄 Инвалидация кэша топ проектов по рейтингу')
      queryClient.invalidateQueries({ queryKey: ['projects', 'top-by-rating'] })
      // Инвалидируем бесконечные списки проектов
      console.log('[Projects] 🔄 Инвалидация кэша бесконечных списков проектов')
      queryClient.invalidateQueries({ queryKey: ['projects', 'all-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['projects', 'top-by-rating-infinite'] })
      // Инвалидируем кэш конкретного пользователя, так как projects_count мог измениться
      if (id) {
        console.log('[Projects] 🔄 Инвалидация кэша пользователя после создания проекта:', id)
        queryClient.invalidateQueries({ queryKey: ['users', id] })
      }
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
      // Инвалидируем недавно добавленные проекты
      queryClient.invalidateQueries({ queryKey: ['projects', 'recent'] })
      // Инвалидируем топ проекты по рейтингу
      queryClient.invalidateQueries({ queryKey: ['projects', 'top-by-rating'] })
      // Инвалидируем бесконечные списки проектов
      queryClient.invalidateQueries({ queryKey: ['projects', 'all-infinite'] })
      queryClient.invalidateQueries({ queryKey: ['projects', 'top-by-rating-infinite'] })
      // Инвалидируем кэш конкретного пользователя, так как projects_count мог измениться
      if (id) {
        console.log('[Projects] 🔄 Инвалидация кэша пользователя после удаления проекта:', id)
        queryClient.invalidateQueries({ queryKey: ['users', id] })
      }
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

export function useSearchProjects(
  searchQuery: Ref<string> | ComputedRef<string>,
  filters: Ref<ISearchFilters> | ComputedRef<ISearchFilters>,
) {
  const debouncedSearchQuery = ref('')

  // Debounce для текстового поиска (800ms - среднее значение между 600-1000)
  const updateDebouncedSearch = useDebounceFn((value: string) => {
    debouncedSearchQuery.value = value
  }, 800)

  // Отслеживаем изменения searchQuery и обновляем debounced значение
  const searchQueryValue = computed(() => {
    return typeof searchQuery === 'string' ? searchQuery : searchQuery.value
  })

  watch(searchQueryValue, (value) => {
    updateDebouncedSearch(value)
  }, { immediate: true })

  const filtersValue = computed(() => {
    if (typeof filters === 'object' && 'value' in filters) {
      return filters.value
    }
    return filters as ISearchFilters
  })

  // Проверяем, есть ли активные фильтры или поисковый запрос
  const hasActiveSearch = computed(() => {
    const query = debouncedSearchQuery.value.trim()
    const hasRating = filtersValue.value.minRating !== undefined && filtersValue.value.minRating > 0
    const hasLanguages = filtersValue.value.languages && filtersValue.value.languages.length > 0
    return !!query || hasRating || hasLanguages
  })

  // Получаем проекты с фильтрами через API только если есть активный поиск
  const {
    data: projects,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['projects', 'search', filtersValue, debouncedSearchQuery],
    queryFn: () => Projects.searchProjects(filtersValue.value),
    enabled: hasActiveSearch,
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  // Клиентская фильтрация по тексту поиска
  const filteredProjects = computed(() => {
    if (!projects.value) {
      return []
    }

    const query = debouncedSearchQuery.value.trim().toLowerCase()

    if (!query) {
      return projects.value
    }

    return projects.value.filter((project: IProject) => {
      const titleMatch = project.title.toLowerCase().includes(query)
      const descriptionMatch = project.description.toLowerCase().includes(query)
      return titleMatch || descriptionMatch
    })
  })

  return {
    projects: filteredProjects,
    isLoading,
    error,
    refetch,
  }
}

/**
 * Получить все проекты с пагинацией и бесконечной прокруткой
 */
export function useAllProjectsInfinite(pageSize = 10) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<IPaginatedResponse<IProject>, Error, InfiniteData<IPaginatedResponse<IProject>>, (string | number)[], QueryDocumentSnapshot | null>({
    queryKey: ['projects', 'all-infinite', pageSize],
    queryFn: ({ pageParam }) => {
      return Projects.getAllProjectsPaginated({
        limit: pageSize,
        startAfter: pageParam || null,
      })
    },
    initialPageParam: null as QueryDocumentSnapshot | null,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.lastDoc : undefined
    },
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const projects = computed(() => {
    return data.value?.pages.flatMap((page: IPaginatedResponse<IProject>) => page.data) || []
  })

  return {
    projects,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  }
}

/**
 * Получить топ проекты с пагинацией и бесконечной прокруткой
 */
export function useTopProjectsByRatingInfinite(pageSize = 10) {
  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<IPaginatedResponse<IProject>, Error, InfiniteData<IPaginatedResponse<IProject>>, (string | number)[], QueryDocumentSnapshot | null>({
    queryKey: ['projects', 'top-by-rating-infinite', pageSize],
    queryFn: ({ pageParam }) => {
      return Projects.getTopProjectsByRatingPaginated({
        limit: pageSize,
        startAfter: pageParam || null,
      })
    },
    initialPageParam: null as QueryDocumentSnapshot | null,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.lastDoc : undefined
    },
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const projects = computed(() => {
    return data.value?.pages.flatMap((page: IPaginatedResponse<IProject>) => page.data) || []
  })

  return {
    projects,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  }
}

/**
 * Поиск проектов с пагинацией, сортировкой и бесконечной прокруткой
 */
export function useSearchProjectsInfinite(
  searchQuery: Ref<string> | ComputedRef<string>,
  filters: Ref<ISearchFilters> | ComputedRef<ISearchFilters>,
  sortBy: Ref<TSortOrder> | ComputedRef<TSortOrder> = computed(() => 'created_at'),
  sortDirection: Ref<TSortDirection> | ComputedRef<TSortDirection> = computed(() => 'desc'),
  pageSize = 20,
) {
  const debouncedSearchQuery = ref('')

  // Debounce для текстового поиска
  const updateDebouncedSearch = useDebounceFn((value: string) => {
    debouncedSearchQuery.value = value
  }, 800)

  const searchQueryValue = computed(() => {
    return typeof searchQuery === 'string' ? searchQuery : searchQuery.value
  })

  watch(searchQueryValue, (value) => {
    updateDebouncedSearch(value)
  }, { immediate: true })

  const filtersValue = computed(() => {
    if (typeof filters === 'object' && 'value' in filters) {
      return filters.value
    }
    return filters as ISearchFilters
  })

  const sortByValue = computed(() => {
    return typeof sortBy === 'string' ? sortBy : sortBy.value
  })

  const sortDirectionValue = computed(() => {
    return typeof sortDirection === 'string' ? sortDirection : sortDirection.value
  })

  const hasActiveSearch = computed(() => {
    const query = debouncedSearchQuery.value.trim()
    const hasRating = filtersValue.value.minRating !== undefined && filtersValue.value.minRating > 0
    const hasLanguages = filtersValue.value.languages && filtersValue.value.languages.length > 0
    const hasDateFrom = !!filtersValue.value.dateFrom
    const hasDateTo = !!filtersValue.value.dateTo
    return !!query || hasRating || hasLanguages || hasDateFrom || hasDateTo
  })

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery<IPaginatedResponse<IProject>, Error, InfiniteData<IPaginatedResponse<IProject>>, (string | number | ISearchFilters | TSortOrder | TSortDirection)[], QueryDocumentSnapshot | null>({
    queryKey: ['projects', 'search-infinite', filtersValue, debouncedSearchQuery, sortByValue, sortDirectionValue, pageSize],
    queryFn: ({ pageParam }) => {
      return Projects.searchProjectsPaginated(
        filtersValue.value,
        {
          limit: pageSize,
          startAfter: pageParam || null,
          sortBy: sortByValue.value,
          sortDirection: sortDirectionValue.value,
        },
      )
    },
    initialPageParam: null as QueryDocumentSnapshot | null,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.lastDoc : undefined
    },
    enabled: hasActiveSearch,
    staleTime: 1 * 60 * 1000, // 1 минута
    gcTime: 5 * 60 * 1000, // 5 минут
  })

  const projects = computed(() => {
    if (!data.value) {
      return []
    }

    const allProjects = data.value.pages.flatMap((page: IPaginatedResponse<IProject>) => page.data)
    const query = debouncedSearchQuery.value.trim().toLowerCase()

    if (!query) {
      return allProjects
    }

    return allProjects.filter((project: IProject) => {
      const titleMatch = project.title.toLowerCase().includes(query)
      const descriptionMatch = project.description.toLowerCase().includes(query)
      return titleMatch || descriptionMatch
    })
  })

  return {
    projects,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  }
}

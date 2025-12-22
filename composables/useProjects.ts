import type { ProjectWithAuthor } from '../app/types/firestore.types'

interface ProjectsResponse {
  projects: ProjectWithAuthor[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    nextCursor: string | null
  }
}

interface ProjectsQuery {
  userId?: string
  tags?: string[]
  sort?: 'popular' | 'best' | 'newest'
  page?: number
  limit?: number
  startAfter?: string | null
}

export const useProjects = () => {
  const fetchProjects = async (query: ProjectsQuery = {}): Promise<ProjectsResponse> => {
    const params: Record<string, string> = {
      page: (query.page || 1).toString(),
      limit: (query.limit || 20).toString(),
      sort: query.sort || 'newest'
    }

    if (query.userId) {
      params.user_id = query.userId
    }

    if (query.tags && query.tags.length > 0) {
      params.tags = query.tags.join(',')
    }

    if (query.startAfter) {
      params.startAfter = query.startAfter
    }

    return await $fetch<ProjectsResponse>('/api/projects', {
      query: params
    })
  }

  return {
    fetchProjects
  }
}

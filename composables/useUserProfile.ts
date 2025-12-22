import type { FirestoreUser } from '../app/types/firestore.types'

interface UsersResponse {
  users: FirestoreUser[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    nextCursor: string | null
  }
}

interface UserQuery {
  page?: number
  limit?: number
  startAfter?: string | null
}

export const useUserProfile = () => {
  const fetchUser = async (userId: string): Promise<FirestoreUser | null> => {
    try {
      const response = await $fetch<UsersResponse>('/api/users', {
        query: {
          limit: '1'
        }
      })

      const user = response.users.find(u => u.id === userId)
      return user || null
    } catch (error) {
      console.error('Ошибка загрузки пользователя:', error)
      return null
    }
  }

  const fetchUsers = async (query: UserQuery = {}): Promise<UsersResponse> => {
    const params: Record<string, string> = {
      page: (query.page || 1).toString(),
      limit: (query.limit || 100).toString()
    }

    if (query.startAfter) {
      params.startAfter = query.startAfter
    }

    return await $fetch<UsersResponse>('/api/users', {
      query: params
    })
  }

  return {
    fetchUser,
    fetchUsers
  }
}

<script setup lang="ts">
import type { FirestoreUser } from '../types/firestore.types'

interface Props {
  sortBy?: 'rating' | 'newest'
}

const props = withDefaults(defineProps<Props>(), {
  sortBy: 'rating'
})

const users = ref<Array<FirestoreUser & { rating?: number }>>([])
const isLoading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const nextCursor = ref<string | null>(null)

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

interface UserStats {
  userId: string
  totalProjects: number
  totalLikes: number
  averageRating: number
  projectsWithRating: number
}

const loadUsers = async (page: number = 1, cursor: string | null = null) => {
  if (isLoading.value) return

  try {
    isLoading.value = true

    const query: Record<string, string> = {
      page: page.toString(),
      limit: '20'
    }

    if (cursor) {
      query.startAfter = cursor
    }

    const response = await $fetch<UsersResponse>('/api/users', {
      query
    })

    // Загружаем статистику для каждого пользователя
    const usersWithStats = await Promise.all(
      response.users.map(async (user) => {
        try {
          const stats = await $fetch<UserStats>(`/api/users/${user.id}/stats`)
          return {
            ...user,
            rating: stats.totalLikes
          }
        } catch (error) {
          console.error(`Failed to load stats for user ${user.id}:`, error)
          return {
            ...user,
            rating: 0
          }
        }
      })
    )

    // Сортируем по рейтингу, если выбрана сортировка по рейтингу
    if (props.sortBy === 'rating') {
      usersWithStats.sort((a, b) => (b.rating || 0) - (a.rating || 0))
    }

    if (page === 1) {
      users.value = usersWithStats
    } else {
      users.value.push(...usersWithStats)
    }

    nextCursor.value = response.pagination.nextCursor
    hasMore.value = !!response.pagination.nextCursor
    currentPage.value = page
  } catch (error) {
    console.error('Ошибка загрузки пользователей:', error)
  } finally {
    isLoading.value = false
  }
}

const loadMore = () => {
  if (!hasMore.value || isLoading.value) return
  loadUsers(currentPage.value + 1, nextCursor.value)
}

const refresh = () => {
  users.value = []
  currentPage.value = 1
  nextCursor.value = null
  hasMore.value = true
  loadUsers(1)
}

onMounted(() => {
  loadUsers(1)
})

watch(() => props.sortBy, () => {
  refresh()
})
</script>

<template>
  <div class="space-y-4">
    <div
      v-if="users.length === 0 && !isLoading"
      class="flex flex-col items-center justify-center py-12 text-center"
    >
      <UIcon
        name="i-lucide-users"
        class="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400">
        {{ $t('user.notFound') }}
      </p>
    </div>

    <div
      v-else
      class="space-y-4"
    >
      <UserCard
        v-for="user in users"
        :key="user.id"
        :user="user"
        :rating="user.rating"
      />

      <div
        v-if="isLoading"
        class="flex justify-center py-8"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="w-6 h-6 animate-spin text-primary-600"
        />
      </div>

      <div
        v-else-if="hasMore"
        class="flex justify-center py-4"
      >
        <UButton
          color="primary"
          variant="ghost"
          @click="loadMore"
        >
          {{ $t('common.loadMore') }}
        </UButton>
      </div>
    </div>
  </div>
</template>

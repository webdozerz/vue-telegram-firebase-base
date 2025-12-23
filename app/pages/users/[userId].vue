<script setup lang="ts">
import { useUserProfile } from '../../../composables/useUserProfile'
import type { FirestoreUser } from '../../types/firestore.types'

const route = useRoute()
const userId = computed(() => route.params.userId as string)

const { fetchUser } = useUserProfile()
const user = ref<FirestoreUser | null>(null)
const isLoading = ref(false)

const sortOptions = [
  { label: 'Новые', value: 'newest' },
  { label: 'Популярные', value: 'popular' },
  { label: 'Лучшие', value: 'best' }
] as const

const selectedSort = ref<'newest' | 'popular' | 'best'>('newest')

// Загружаем пользователя при изменении userId
watch(userId, async (newUserId) => {
  isLoading.value = true
  try {
    user.value = await fetchUser(newUserId)
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen pb-20">
    <div
      v-if="isLoading"
      class="flex flex-col items-center justify-center min-h-screen pb-20"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="w-8 h-8 animate-spin text-primary-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400">
        Загрузка...
      </p>
    </div>

    <div
      v-else-if="!user"
      class="flex flex-col items-center justify-center min-h-screen pb-20"
    >
      <UIcon
        name="i-lucide-user-x"
        class="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400">
        Пользователь не найден
      </p>
      <UButton
        to="/users"
        class="mt-4"
      >
        Вернуться к списку пользователей
      </UButton>
    </div>

    <div
      v-else
      class="container mx-auto px-4 py-6"
    >
      <!-- Информация о пользователе -->
      <div class="mb-6">
        <UserProfile
          :user="user"
          :show-projects="false"
        />
      </div>

      <!-- Список проектов -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
            Проекты
          </h2>
          <USelectMenu
            v-model="selectedSort"
            :options="sortOptions"
            option-attribute="label"
            value-attribute="value"
            size="sm"
          />
        </div>

        <ProjectList
          :user-id="userId"
          :sort="selectedSort"
        />
      </div>
    </div>
  </div>
</template>

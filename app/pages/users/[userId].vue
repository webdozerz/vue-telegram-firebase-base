<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute } from '#app'

import { useI18n } from 'vue-i18n'
import { useUserProfile } from '../../../composables/useUserProfile'
import type { FirestoreUser } from '../../types/firestore.types'

const route = useRoute()
const { t } = useI18n()
const userId = computed(() => route.params.userId as string)

const { fetchUser } = useUserProfile()
const user = ref<FirestoreUser | null>(null)
const isLoading = ref(false)

const sortOptions = computed(() => [
  { label: t('pages.users.sort.newest'), value: 'newest' },
  { label: t('pages.users.sort.popular'), value: 'popular' },
  { label: t('pages.users.sort.best'), value: 'best' }
] as const)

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
        {{ $t('common.loading') }}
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
        {{ $t('pages.users.notFound') }}
      </p>
      <UButton
        to="/users"
        class="mt-4"
      >
        {{ $t('pages.users.backToList') }}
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
            {{ $t('pages.users.projects') }}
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

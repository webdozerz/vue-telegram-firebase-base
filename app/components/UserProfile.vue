<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { FirestoreUser } from '../types/firestore.types'

interface Props {
  user: FirestoreUser
  showProjects?: boolean
}

withDefaults(defineProps<Props>(), {
  showProjects: true
})

const { locale } = useI18n()

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value, {
    year: 'numeric',
    month: 'long'
  })
}
</script>

<template>
  <div class="space-y-6">
    <!-- Информация о пользователе -->
    <UCard>
      <div class="flex flex-col items-center text-center space-y-4 p-6">
        <UAvatar
          :src="user.avatar_url || undefined"
          :alt="user.display_name || user.username || $t('common.user')"
          size="xl"
          class="ring-4 ring-primary-100 dark:ring-primary-900"
        />

        <div class="space-y-1">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ user.display_name || user.username || $t('common.user') }}
          </h1>
          <p
            v-if="user.username"
            class="text-gray-600 dark:text-gray-400"
          >
            @{{ user.username }}
          </p>
        </div>

        <p
          v-if="user.bio"
          class="text-gray-700 dark:text-gray-300 max-w-md"
        >
          {{ user.bio }}
        </p>

        <div
          v-if="user.tech_stack && user.tech_stack.length > 0"
          class="flex flex-wrap gap-2 justify-center"
        >
          <UBadge
            v-for="tech in user.tech_stack"
            :key="tech"
            color="primary"
            variant="subtle"
          >
            {{ tech }}
          </UBadge>
        </div>

        <div class="text-sm text-gray-500 dark:text-gray-500">
          {{ $t('user.memberSince') }} {{ formatDate(user.created_at) }}
        </div>
      </div>
    </UCard>

    <!-- Проекты пользователя -->
    <div
      v-if="showProjects"
      class="space-y-4"
    >
      <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
        {{ $t('project.projects') }}
      </h2>
      <ProjectList :user-id="user.id" />
    </div>
  </div>
</template>

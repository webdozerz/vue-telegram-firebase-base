<script setup lang="ts">
import { ref } from 'vue'
import { useAuth } from '../../composables/useAuth'
import type { ProjectWithAuthor } from '../types/firestore.types'

const { user, isLoading } = useAuth()
const showProjectForm = ref(false)
const projectListKey = ref(0)

const handleProjectCreated = (_project: ProjectWithAuthor) => {
  // Обновляем список проектов
  projectListKey.value++
  showProjectForm.value = false
}
</script>

<template>
  <div class="min-h-screen pb-20">
    <div
      v-if="isLoading || !user"
      class="flex flex-col items-center justify-center min-h-screen pb-20"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="w-8 h-8 animate-spin text-primary-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400">
        {{ $t('pages.profile.loadingProfile') }}
      </p>
    </div>

    <div
      v-else
      class="container mx-auto px-4 py-6"
    >
      <div class="space-y-6">
        <!-- Информация о пользователе -->
        <UserProfile
          :user="user"
          :show-projects="false"
        />

        <!-- Список проектов пользователя -->
        <div
          :key="projectListKey"
          class="space-y-4"
        >
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
              {{ $t('pages.profile.title') }}
            </h2>
            <UButton
              color="primary"
              icon="i-lucide-plus"
              @click="showProjectForm = true"
            >
              {{ $t('pages.profile.createProject') }}
            </UButton>
          </div>
          <ProjectList :user-id="user.id" />
        </div>
      </div>
    </div>

    <!-- Форма создания проекта -->
    <ProjectForm
      v-model:open="showProjectForm"
      :on-success="handleProjectCreated"
    />
  </div>
</template>

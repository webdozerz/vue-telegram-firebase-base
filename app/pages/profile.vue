<script setup lang="ts">
import { useAuth } from '../../composables/useAuth'

const { user, isLoading } = useAuth()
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
        Загрузка профиля...
      </p>
    </div>

    <div
      v-else
      class="container mx-auto px-4 py-6"
    >
      <UserProfile :user="user" />
    </div>
  </div>
</template>

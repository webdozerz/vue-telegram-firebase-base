<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth } from '../../composables/useAuth'

const { user, isAuthenticated } = useAuth()

const isLoading = ref(false)

onMounted(async () => {
  if (!isAuthenticated.value && user.value) {
    isLoading.value = true
    // Данные пользователя уже загружены через useAuth
    isLoading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen pb-20">
    <div
      v-if="!isAuthenticated"
      class="flex flex-col items-center justify-center min-h-screen pb-20"
    >
      <UIcon
        name="i-lucide-lock"
        class="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400 mb-4">
        Необходима авторизация
      </p>
      <UButton
        to="/"
        color="primary"
      >
        На главную
      </UButton>
    </div>

    <div
      v-else-if="!user"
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

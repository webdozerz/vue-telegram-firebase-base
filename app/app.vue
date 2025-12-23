<script setup lang="ts">
import { useAuth } from '../composables/useAuth'
import { onMounted } from 'vue'
import { useTelegram } from '../composables/useTelegram'

const { isMobile } = useTelegram()
const { isAuthenticated, autoAuth } = useAuth()

// Автоматическая авторизация при монтировании компонента
onMounted(async () => {
  if (!isAuthenticated.value) {
    try {
      await autoAuth()
    } catch (error) {
      console.error('[app.vue] Ошибка при автоматической авторизации:', error)
    }
  }
})
</script>

<template>
  <UApp>
    <UMain :class="isMobile ? 'pt-25' : 'pt-0'">
      <NuxtPage />
    </UMain>
    <BottomNavigation />
  </UApp>
</template>

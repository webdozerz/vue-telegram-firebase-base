<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t } = useI18n()

const menuItems = computed(() => [
  {
    label: t('navigation.home'),
    to: '/',
    icon: 'i-lucide-home'
  },
  {
    label: t('navigation.users'),
    to: '/users',
    icon: 'i-lucide-users'
  },
  {
    label: t('navigation.profile'),
    to: '/profile',
    icon: 'i-lucide-user'
  }
])

const isActive = (path: string) => {
  return route.path === path
}
</script>

<template>
  <nav
    class="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 safe-area-inset-bottom"
  >
    <div class="flex items-center justify-around h-16 px-2">
      <NuxtLink
        v-for="item in menuItems"
        :key="item.to"
        :to="item.to"
        class="flex flex-col items-center justify-center flex-1 h-full transition-colors"
        :class="[
          isActive(item.to)
            ? 'text-primary-600 dark:text-primary-400'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
        ]"
      >
        <UIcon
          :name="item.icon"
          class="w-6 h-6 mb-1"
        />
        <span class="text-xs font-medium">{{ item.label }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
.safe-area-inset-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}
</style>

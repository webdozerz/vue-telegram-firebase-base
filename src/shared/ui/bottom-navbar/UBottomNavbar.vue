<script setup lang="ts">
import { useRoute } from 'vue-router'

import useI18n from '@/shared/composables/useI18n'

const route = useRoute()
const { t } = useI18n()

const navItems = [
  {
    path: '/',
    icon: 'pi-folder',
    key: 'projects',
  },
  {
    path: '/users',
    icon: 'pi-users',
    key: 'users',
  },
  {
    path: '/profile',
    icon: 'pi-user',
    key: 'profile',
  },
]

const isActive = (path: string) => {
  if (path === '/') {
    return route.path === '/'
  }
  return route.path.startsWith(path)
}
</script>

<template>
  <nav class="bottom-navbar">
    <router-link
      v-for="item in navItems"
      :key="item.path"
      :to="item.path"
      class="nav-item"
      :class="{ 'nav-item_active': isActive(item.path) }"
    >
      <i :class="`pi ${item.icon}`" />
      <span>{{ t(`navigation.${item.key}`) }}</span>
    </router-link>
  </nav>
</template>

<style lang="sass" scoped>
@use './UBottomNavbar'
</style>

<script setup lang="ts">
import { useRoute } from 'vue-router'

import { ROUTE_PATH_DEFAULT } from '@/shared/constants'

const route = useRoute()

const navItems = [
  {
    path: ROUTE_PATH_DEFAULT,
    icon: 'pi-home',
    key: 'home',
  },
]

const isActive = (path: string) => {
  return route.path === path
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
      <span>{{ $t(`navigation.${item.key}`) }}</span>
    </router-link>
  </nav>
</template>

<style lang="sass" scoped>
@use './UBottomNavbar'
</style>

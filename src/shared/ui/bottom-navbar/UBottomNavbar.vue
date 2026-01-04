<script setup lang="ts">
import { useRoute } from 'vue-router'

import { ROUTE_PATH_DEFAULT, ROUTE_PATH_PROFILE, ROUTE_PATH_SEARCH } from '@/shared/constants'

const route = useRoute()

const navItems = [
  {
    path: ROUTE_PATH_DEFAULT,
    icon: 'pi-folder',
    key: 'projects',
  },
  {
    path: ROUTE_PATH_SEARCH,
    icon: 'pi-search',
    key: 'search',
  },
  {
    path: ROUTE_PATH_PROFILE,
    icon: 'pi-user',
    key: 'profile',
  },
]

const isActive = (path: string) => {
  if (path === ROUTE_PATH_DEFAULT) {
    return route.path === ROUTE_PATH_DEFAULT
  }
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

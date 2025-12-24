<script setup lang="ts">
import useTelegram from '@/shared/composables/useTelegram'
import { UBottomNavbar } from '@/shared/ui'

const { isMobile } = useTelegram()
</script>

<template>
  <div class="layout-main" :class="{ 'layout-main_mobile': isMobile }">
    <slot />
    <UBottomNavbar />
  </div>
</template>

<style lang="sass" scoped>
.layout-main
  padding: var(--padding-4) var(--padding-8)
  min-height: 100vh
  padding-bottom: calc(70px + var(--padding-4) + env(safe-area-inset-bottom))
  background-color: var(--bg-primary)
  color: var(--text-primary)

  &_mobile
    padding-top: var(--padding-15)
</style>

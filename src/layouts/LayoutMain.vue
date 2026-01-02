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
  padding-bottom: calc(90px + var(--spacing-16) + env(safe-area-inset-bottom))
  background: var(--bg-primary)
  background-image: radial-gradient(circle at 20% 50%, rgba(56, 189, 248, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.03) 0%, transparent 50%)
  color: var(--text-primary)
  position: relative

  &::before
    content: ''
    position: fixed
    top: 0
    left: 0
    right: 0
    bottom: 0
    background: radial-gradient(circle at 20% 50%, rgba(56, 189, 248, 0.05) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(56, 189, 248, 0.03) 0%, transparent 50%)
    pointer-events: none
    z-index: 0

  > *:not(.bottom-navbar)
    position: relative
    z-index: 1

  &_mobile
    padding-top: var(--padding-15)
</style>

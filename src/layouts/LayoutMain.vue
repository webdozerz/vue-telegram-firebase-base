<script setup lang="ts">
import useTelegram from '@/shared/composables/useTelegram'

const { isMobile } = useTelegram()
</script>

<template>
  <div class="layout-main" :class="{ 'layout-main_mobile': isMobile }">
    <slot />
  </div>
</template>

<style lang="sass" scoped>
.layout-main
  padding: var(--padding-4) var(--padding-8)
  min-height: 100vh

  &_mobile
    padding-top: var(--padding-15)
</style>

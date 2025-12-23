<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent, ref } from 'vue'
import { useRoute } from 'vue-router'
import { storeToRefs } from 'pinia'

import type { ToastPosition } from '@/shared/utils/toast-helper/toastHelper'
import { useStore } from '@/stores'

const route = useRoute()
const { auth } = useStore()
const { isAuth, userEmail } = storeToRefs(auth)

const toastPosition = ref<ToastPosition>('bottom-right')

const layoutCache = new Map<string, Component>()

const LayoutComponent = computed<Component>(() => {
  const layoutName = route.meta.layout || 'LayoutMain'

  if (!layoutCache.has(layoutName)) {
    layoutCache.set(layoutName, defineAsyncComponent(() => import(`@/layouts/${layoutName}.vue`)))
  }

  return layoutCache.get(layoutName)!
})
</script>

<template>
  <div>
    <header class="app__header">
      <div
        v-if="isAuth"
        class="app__user-info"
      >
        <span class="app__user-email">{{ userEmail }}</span>
      </div>
    </header>
    <component :is="LayoutComponent">
      <router-view />
    </component>
    <Teleport to="body">
      <Toast :position="toastPosition" />
    </Teleport>
  </div>
</template>

<style lang="sass">
#app
  margin: 0.5rem

.app
  &__header
    display: flex
    justify-content: flex-start
    align-items: center
    gap: 0.5rem

  &__user-info
    display: flex
    align-items: center
    gap: 0.5rem
    margin-left: auto

  &__user-email
    font-size: 0.875rem
    color: var(--text-color)
</style>

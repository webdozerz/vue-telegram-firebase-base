<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMiniApp, useViewport } from 'vue-tg'

import { useAuth } from '@/shared/composables/useAuth'

const route = useRoute()
const viewport = useViewport()
const miniApp = useMiniApp()
const { initTelegramUser } = useAuth()
const layoutCache = new Map<string, Component>()

const LayoutComponent = computed<Component>(() => {
  const layoutName = route.meta.layout || 'LayoutMain'

  if (!layoutCache.has(layoutName)) {
    layoutCache.set(layoutName, defineAsyncComponent(() => import(`@/layouts/${layoutName}.vue`)))
  }

  return layoutCache.get(layoutName)!
})

onMounted(() => {
  miniApp.ready()

  if (miniApp.isReady) {
    viewport.expand()
    initTelegramUser()
  }
})
</script>

<template>
  <component :is="LayoutComponent">
    <router-view />
  </component>
  <Teleport to="body">
    <Toast position="bottom-right" />
  </Teleport>
</template>

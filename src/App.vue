<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMiniApp, useViewport } from 'vue-tg'

const route = useRoute()
const viewport = useViewport()
const miniApp = useMiniApp()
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

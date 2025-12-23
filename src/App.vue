<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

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
  <component :is="LayoutComponent">
    <router-view />
  </component>
  <Teleport to="body">
    <Toast position="bottom-right" />
  </Teleport>
</template>

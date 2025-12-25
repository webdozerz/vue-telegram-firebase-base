<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMiniApp, useViewport } from 'vue-tg'

import { useAuth } from '@/shared/composables/useAuth'
import useTelegram from '@/shared/composables/useTelegram'

const route = useRoute()
const viewport = useViewport()
const miniApp = useMiniApp()
const { initTelegramUser, initTelegramAuth } = useAuth()
const { nativeTelegram } = useTelegram()
const layoutCache = new Map<string, Component>()

const LayoutComponent = computed<Component>(() => {
  const layoutName = route.meta.layout || 'LayoutMain'

  if (!layoutCache.has(layoutName)) {
    layoutCache.set(layoutName, defineAsyncComponent(() => import(`@/layouts/${layoutName}.vue`)))
  }

  return layoutCache.get(layoutName)!
})

function initNativeTelegram() {
  if (nativeTelegram.value) {
    try {
      nativeTelegram.value.requestFullscreen()
      nativeTelegram.value.disableVerticalSwipes()
    }
    catch (error) {
      console.log('Error initializing native Telegram', error)
    }
  }
}

onMounted(async () => {
  miniApp.ready()

  if (miniApp.isReady) {
    viewport.expand()
    initTelegramUser()
    initNativeTelegram()

    // Инициализируем Firebase Auth с Telegram
    await initTelegramAuth()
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

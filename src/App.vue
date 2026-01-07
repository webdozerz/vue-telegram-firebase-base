<script setup lang="ts">
import type { Component } from 'vue'
import { computed, defineAsyncComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useMiniApp, useViewport } from 'vue-tg'
import ConfirmDialog from 'primevue/confirmdialog'

import { useAuth } from '@/shared/composables/useAuth'
import useTelegram from '@/shared/composables/useTelegram'

const route = useRoute()
const viewport = useViewport()
const miniApp = useMiniApp()
const { initTelegramUser, initTelegramAuth } = useAuth()
const { nativeTelegram, isMobile } = useTelegram()
const layoutCache = new Map<string, Component>()

const LayoutComponent = computed<Component>(() => {
  const layoutName = route.meta.layout || 'LayoutMain'

  if (!layoutCache.has(layoutName)) {
    layoutCache.set(layoutName, defineAsyncComponent(() => import(`@/layouts/${layoutName}.vue`)))
  }

  return layoutCache.get(layoutName)!
})

function initNativeTelegram() {
  if (nativeTelegram.value && isMobile.value) {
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
    <router-view v-slot="{ Component: RouteComponent }">
      <Transition
        name="page"
        mode="out-in"
      >
        <component
          :is="RouteComponent"
          :key="route.path"
        />
      </Transition>
    </router-view>
  </component>
  <Teleport to="body">
    <UGlobalLoader />
    <Toast
      position="bottom-right"
      :pt="{
        root: {
          style: 'width: fit-content; bottom: calc(70px + env(safe-area-inset-bottom) + 16px);',
        },
        messageContent: {
          style: 'display: flex; align-items: center;',
        },
        closeButton: {
          style: 'display: none;',
        },
      }"
    />
    <ConfirmDialog />
  </Teleport>
</template>

<style lang="sass">
// Анимации переходов между страницами
.page-enter-active,
.page-leave-active
  transition: opacity 0.3s ease, transform 0.3s ease

.page-enter-from
  opacity: 0
  transform: translateX(20px)

.page-leave-to
  opacity: 0
  transform: translateX(-20px)
</style>

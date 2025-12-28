<script setup lang="ts">
import { computed } from 'vue'

import { useAuthStore } from '@/stores/modules/auth'

import QProfileProjects from './ui/QProfileProjects.vue'

const authStore = useAuthStore()

const user = computed(() => authStore.telegramUser)
</script>

<template>
  <div class="q-profile">
    <!-- <UProfileCard
      v-if="user"
      :user="user"
    />
    <div v-else class="q-profile__empty">
      <p>{{ $t('pages.profile.loadingProfile') }}</p>
    </div> -->
    <QProfileProjects v-if="user" />
  </div>
</template>

<style lang="sass" scoped>
@use './QProfile'
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useAdmin } from '@/shared/composables/useAdmin'
import { ROUTE_PATH_ADMIN_PROJECTS } from '@/shared/constants'
import { useAuthStore } from '@/stores/modules/auth'

import QProfileFavorites from './ui/QProfileFavorites.vue'
import QProfileProjects from './ui/QProfileProjects.vue'

const authStore = useAuthStore()
const router = useRouter()
const { isAdmin } = useAdmin()

const user = computed(() => authStore.telegramUser)
const activeTab = ref<'projects' | 'favorites'>('projects')

const goToAdmin = () => {
  router.push(ROUTE_PATH_ADMIN_PROJECTS)
}
</script>

<template>
  <div class="q-profile">
    <UProfileCard
      v-if="user"
      :user="user"
    />
    <div v-else class="q-profile__empty">
      <p>{{ $t('pages.profile.loadingProfile') }}</p>
    </div>
    <div v-if="user && isAdmin" class="q-profile__admin-link">
      <Button
        :label="$t('pages.profile.adminPanel')"
        icon="pi pi-cog"
        severity="info"
        outlined
        class="q-profile__admin-button"
        @click="goToAdmin"
      />
    </div>
    <div v-if="user" class="q-profile__tabs">
      <Button
        :label="$t('pages.profile.title')"
        :severity="activeTab === 'projects' ? 'primary' : 'secondary'"
        :outlined="activeTab !== 'projects'"
        @click="activeTab = 'projects'"
      />
      <Button
        :label="$t('favorites.title')"
        :severity="activeTab === 'favorites' ? 'primary' : 'secondary'"
        :outlined="activeTab !== 'favorites'"
        @click="activeTab = 'favorites'"
      />
    </div>
    <QProfileProjects v-if="user && activeTab === 'projects'" />
    <QProfileFavorites v-if="user && activeTab === 'favorites'" />
  </div>
</template>

<style lang="sass" scoped>
@use './QProfile'
</style>

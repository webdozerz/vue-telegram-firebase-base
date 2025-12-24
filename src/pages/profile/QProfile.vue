<script setup lang="ts">
import { computed } from 'vue'

import useI18n from '@/shared/composables/useI18n'
import { useAuthStore } from '@/stores/modules/auth'

const authStore = useAuthStore()
const { t } = useI18n()

const user = computed(() => authStore.telegramUser)

const fullName = computed(() => {
  if (!user.value)
    return ''
  const parts = [user.value.first_name]
  if (user.value.last_name) {
    parts.push(user.value.last_name)
  }
  return parts.join(' ')
})

const initials = computed(() => {
  if (!user.value)
    return ''
  const first = user.value.first_name?.[0]?.toUpperCase() || ''
  const last = user.value.last_name?.[0]?.toUpperCase() || ''
  return first + last
})
</script>

<template>
  <div class="q-profile">
    <div v-if="user" class="q-profile__card">
      <div class="q-profile__header">
        <div class="q-profile__avatar">
          <img
            v-if="user.photo_url"
            :src="user.photo_url"
            :alt="fullName"
            class="q-profile__avatar-img"
          >
          <div v-else class="q-profile__avatar-placeholder">
            {{ initials }}
          </div>
        </div>
        <div class="q-profile__info">
          <div class="q-profile__name-wrapper">
            <h2 class="q-profile__name">
              {{ fullName }}
            </h2>
            <span v-if="user.is_premium" class="q-profile__badge">
              <i class="pi pi-star-fill" />
              {{ t('pages.profile.premium') }}
            </span>
          </div>
          <p v-if="user.username" class="q-profile__username">
            @{{ user.username }}
          </p>
        </div>
      </div>
      <div class="q-profile__details">
        <div class="q-profile__detail-item">
          <span class="q-profile__detail-label">{{ t('pages.profile.userId') }}:</span>
          <span class="q-profile__detail-value">{{ user.id }}</span>
        </div>
      </div>
    </div>
    <div v-else class="q-profile__empty">
      <p>{{ t('pages.profile.loadingProfile') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProfile'
</style>

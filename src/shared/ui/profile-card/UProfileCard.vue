<script setup lang="ts">
import { computed } from 'vue'

import { UElectricBorder } from '@/shared/ui'
import type { TelegramWebApps } from '@/types/telegram'

interface Props {
  user: TelegramWebApps.WebAppUser
}

const props = defineProps<Props>()

const fullName = computed(() => {
  const parts = [props.user.first_name]
  if (props.user.last_name) {
    parts.push(props.user.last_name)
  }
  return parts.join(' ')
})

const initials = computed(() => {
  const first = props.user.first_name?.[0]?.toUpperCase() || ''
  const last = props.user.last_name?.[0]?.toUpperCase() || ''
  return first + last
})
</script>

<template>
  <UElectricBorder
    color="#38BDF8"
    :speed="1"
    :chaos="0.5"
    :thickness="2"
    :style="{ borderRadius: 'var(--radius-m)' }"
  >
    <div class="u-profile-card">
      <div class="u-profile-card__header">
        <div class="u-profile-card__avatar">
          <img
            v-if="user.photo_url"
            :src="user.photo_url"
            :alt="fullName"
            class="u-profile-card__avatar-img"
          >
          <div v-else class="u-profile-card__avatar-placeholder">
            {{ initials }}
          </div>
        </div>
        <div class="u-profile-card__info">
          <div class="u-profile-card__name-wrapper">
            <h2 class="u-profile-card__name">
              {{ fullName }}
            </h2>
            <span v-if="user.is_premium" class="u-profile-card__badge">
              <i class="pi pi-star-fill" />
              {{ $t('pages.profile.premium') }}
            </span>
          </div>
          <p v-if="user.username" class="u-profile-card__username">
            @{{ user.username }}
          </p>
        </div>
      </div>
      <div class="u-profile-card__details">
        <div class="u-profile-card__detail-item">
          <span class="u-profile-card__detail-label">{{ $t('pages.profile.userId') }}:</span>
          <span class="u-profile-card__detail-value">{{ user.id }}</span>
        </div>
      </div>
    </div>
  </UElectricBorder>
</template>

<style lang="sass" scoped>
@use './UProfileCard'
</style>

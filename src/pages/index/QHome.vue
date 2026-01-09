<script setup lang="ts">
import { useI18n } from '@/shared/composables/useI18n'

const { t } = useI18n()
</script>

<template>
  <div class="home">
    <div class="home__content">
      <h1 class="home__title">
        {{ t('pages.home.title') }}
      </h1>
      <p class="home__description">
        {{ t('pages.home.description') }}
      </p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QHome'
</style>

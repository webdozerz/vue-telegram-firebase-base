<script setup lang="ts">
import { useGlobalLoader } from '@/shared/composables/useGlobalLoader'

const { isVisible } = useGlobalLoader()
</script>

<template>
  <Transition name="u-global-loader">
    <div
      v-if="isVisible"
      class="u-global-loader"
    >
      <div class="u-global-loader__overlay" />
      <div class="u-global-loader__content">
        <div class="u-global-loader__hand u-global-loader__hand--left">
          <img
            src="/images/loader/left_hand.png"
            alt=""
            class="u-global-loader__hand-image"
          >
        </div>
        <div class="u-global-loader__spinner">
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--1" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--2" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--3" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--4" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--5" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--6" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--7" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--8" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--9" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--10" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--11" />
          <div class="u-global-loader__spinner-bar u-global-loader__spinner-bar--12" />
        </div>
        <div class="u-global-loader__hand u-global-loader__hand--right">
          <img
            src="/images/loader/right_hand.png"
            alt=""
            class="u-global-loader__hand-image"
          >
        </div>
      </div>
    </div>
  </Transition>
</template>

<style lang="sass" scoped>
@use './UGlobalLoader'
</style>

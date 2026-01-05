<script setup lang="ts">
import { computed } from 'vue'

interface UShinyTextProps {
  text?: string
  disabled?: boolean
  speed?: number
  className?: string
}

const props = withDefaults(defineProps<UShinyTextProps>(), {
  text: '',
  disabled: false,
  speed: 5,
  className: '',
})

const animationDuration = computed(() => `${props.speed}s`)
</script>

<template>
  <div
    class="u-shiny-text" :class="[{ 'u-shiny-text--disabled': props.disabled }, props.className]"
    :style="{
      backgroundImage:
        'linear-gradient(120deg, rgba(255, 255, 255, 0) 40%, rgba(255, 255, 255, 0.8) 50%, rgba(255, 255, 255, 0) 60%)',
      backgroundSize: '200% 100%',
      WebkitBackgroundClip: 'text',
      animationDuration,
    }"
  >
    {{ props.text }}
  </div>
</template>

<style lang="sass" scoped>
@use './UShinyText'
</style>

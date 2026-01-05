<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { computed } from 'vue'

interface GradientBorderProps {
  colors?: string[]
  animationSpeed?: number
  thickness?: number
  className?: string
  style?: CSSProperties
}

const props = withDefaults(defineProps<GradientBorderProps>(), {
  colors: () => ['#ffaa40', '#9c40ff', '#ffaa40'],
  animationSpeed: 8,
  thickness: 2,
})

const gradientStyle = computed(() => {
  const style: Record<string, string> = {
    backgroundImage: `linear-gradient(to right, ${props.colors.join(', ')})`,
    backgroundSize: '300% 100%',
  }
  return style
})

const borderStyle = computed<CSSProperties>(() => {
  const radius = props.style?.borderRadius

  return {
    ...gradientStyle.value,
    'borderRadius': typeof radius === 'number' ? `${radius}px` : (radius || 'var(--radius-m)'),
    '--animation-duration': `${props.animationSpeed}s`,
    '--thickness': `${props.thickness}px`,
  } as CSSProperties
})

const innerStyle = computed<CSSProperties>(() => {
  const radius = props.style?.borderRadius
  const radiusValue = typeof radius === 'number' ? `${radius}px` : (radius || 'var(--radius-m)')

  return {
    'borderRadius': radiusValue,
    '--thickness': `${props.thickness}px`,
  }
})

const contentStyle = computed<CSSProperties>(() => {
  const radius = props.style?.borderRadius

  return {
    borderRadius: typeof radius === 'number' ? `${radius}px` : (radius || 'var(--radius-m)'),
  }
})
</script>

<template>
  <div
    :class="`u-gradient-border ${className || ''}`"
    :style="style"
  >
    <div
      class="u-gradient-border__border"
      :style="borderStyle"
    />
    <div
      class="u-gradient-border__inner"
      :style="innerStyle"
    />
    <div
      class="u-gradient-border__content"
      :style="contentStyle"
    >
      <slot />
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './GradientBorder'
</style>

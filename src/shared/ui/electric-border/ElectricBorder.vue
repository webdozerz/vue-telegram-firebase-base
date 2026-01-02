<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { computed } from 'vue'

interface IElectricBorderProps {
  color?: string
  thickness?: number
  className?: string
  style?: CSSProperties
}

const props = withDefaults(defineProps<IElectricBorderProps>(), {
  color: '#28FF85',
  thickness: 2,
})

function hexToRgba(hex: string, alpha = 1): string {
  if (!hex)
    return `rgba(0,0,0,${alpha})`
  let h = hex.replace('#', '')
  if (h.length === 3) {
    h = h
      .split('')
      .map(c => c + c)
      .join('')
  }
  const int = Number.parseInt(h, 16)
  const r = (int >> 16) & 255
  const g = (int >> 8) & 255
  const b = int & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const inheritRadius = computed<CSSProperties>(() => {
  const radius = props.style?.borderRadius

  if (radius === undefined) {
    return { borderRadius: 'inherit' }
  }

  if (typeof radius === 'number') {
    return { borderRadius: `${radius}px` }
  }

  return { borderRadius: radius }
})

const strokeStyle = computed<CSSProperties>(() => ({
  ...inheritRadius.value,
  borderWidth: `${props.thickness}px`,
  borderStyle: 'solid',
  borderColor: props.color,
  willChange: 'border-color',
  transform: 'translateZ(0)',
}))

const glowStyle = computed<CSSProperties>(() => ({
  ...inheritRadius.value,
  borderWidth: `${props.thickness}px`,
  borderStyle: 'solid',
  borderColor: hexToRgba(props.color, 0.6),
  filter: `blur(${2 + props.thickness * 0.5}px)`,
  opacity: 0.5,
  willChange: 'filter, opacity',
  transform: 'translateZ(0)',
}))
</script>

<template>
  <div class="u-electric-border" :class="props.className" :style="props.style">
    <div class="u-electric-border__overlay" :style="inheritRadius">
      <div class="u-electric-border__stroke" :style="strokeStyle" />
      <div class="u-electric-border__glow" :style="glowStyle" />
    </div>

    <div class="u-electric-border__content" :style="inheritRadius">
      <slot />
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './ElectricBorder'
</style>

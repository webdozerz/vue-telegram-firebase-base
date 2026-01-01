<script setup lang="ts">
import Skeleton from 'primevue/skeleton'
</script>

<template>
  <div class="u-skeleton-user-card">
    <Skeleton shape="circle" size="3rem" class="u-skeleton-user-card__avatar" />
    <div class="u-skeleton-user-card__info">
      <Skeleton width="8rem" height="1.25rem" class="u-skeleton-user-card__name" />
      <Skeleton width="6rem" height="1rem" class="u-skeleton-user-card__projects" />
    </div>
  </div>
</template>

<style lang="sass" scoped>
.u-skeleton-user-card
  display: flex
  align-items: center
  gap: var(--spacing-12)
  background: var(--bg-filled)
  border-radius: var(--radius-m)
  padding: var(--spacing-16)
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-shadow) 30%, transparent)
  cursor: pointer
  transition: transform 0.2s ease, box-shadow 0.2s ease

  &:hover
    box-shadow: 0 4px 12px color-mix(in srgb, var(--color-shadow) 40%, transparent)

  &__avatar
    flex-shrink: 0

  &__info
    flex: 1
    display: flex
    flex-direction: column
    gap: var(--spacing-4)

  &__name
    margin-bottom: var(--spacing-4)

  &__projects
    margin: 0
</style>

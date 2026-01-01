<script setup lang="ts">
import Skeleton from 'primevue/skeleton'
</script>

<template>
  <div class="u-skeleton-project-card">
    <div class="u-skeleton-project-card__header">
      <Skeleton width="60%" height="1.5rem" class="u-skeleton-project-card__title" />
      <Skeleton width="3rem" height="1.25rem" class="u-skeleton-project-card__rating" />
    </div>
    <Skeleton width="100%" height="1rem" class="u-skeleton-project-card__description" />
    <Skeleton width="100%" height="1rem" class="u-skeleton-project-card__description" />
    <Skeleton width="40%" height="1rem" class="u-skeleton-project-card__description" />
    <div class="u-skeleton-project-card__footer">
      <Skeleton width="4rem" height="1.5rem" border-radius="0.25rem" class="u-skeleton-project-card__tag" />
      <div class="u-skeleton-project-card__links">
        <Skeleton width="3rem" height="1rem" />
        <Skeleton width="4rem" height="1rem" />
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
.u-skeleton-project-card
  background: var(--bg-filled)
  border-radius: var(--radius-m)
  padding: var(--spacing-20)
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-shadow) 30%, transparent)

  &__header
    display: flex
    justify-content: space-between
    align-items: center
    gap: var(--spacing-12)
    margin-bottom: var(--spacing-8)

  &__title
    flex: 1

  &__rating
    flex-shrink: 0

  &__description
    margin-bottom: var(--spacing-4)

    &:last-of-type
      margin-bottom: var(--spacing-12)

  &__footer
    display: flex
    justify-content: space-between
    align-items: center
    gap: var(--spacing-12)

  &__tag
    flex-shrink: 0

  &__links
    display: flex
    gap: var(--spacing-12)
</style>

<script setup lang="ts">
import { computed } from 'vue'

import { useFavorites, useIsFavorite } from '@/shared/composables/useFavorites'

interface Props {
  projectId: string
  size?: 'small' | 'normal' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'normal',
})

const { isFavorite, isLoading } = useIsFavorite(computed(() => props.projectId))
const { addFavorite, removeFavorite, isAdding, isRemoving } = useFavorites()

const handleClick = (event: Event) => {
  event.stopPropagation()
  if (isFavorite.value) {
    removeFavorite(props.projectId)
  }
  else {
    addFavorite(props.projectId)
  }
}

const isPending = computed(() => isAdding.value || isRemoving.value || isLoading.value)
</script>

<template>
  <Button
    :icon="isFavorite ? 'pi pi-heart-fill' : 'pi pi-heart'"
    :severity="isFavorite ? 'danger' : 'secondary'"
    :size="size"
    text
    rounded
    :loading="isPending"
    :disabled="isPending"
    :title="isFavorite ? $t('favorites.remove') : $t('favorites.add')"
    class="u-favorite-button"
    :class="{ 'u-favorite-button--active': isFavorite }"
    @click="handleClick"
  />
</template>

<style lang="sass" scoped>
.u-favorite-button
  transition: transform 0.2s ease, color 0.2s ease

  &:hover:not(:disabled)
    transform: scale(1.1)

  &--active
    color: var(--color-danger)

    &:hover:not(:disabled)
      color: var(--color-danger)
</style>

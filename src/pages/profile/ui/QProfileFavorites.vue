<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useFavorites } from '@/shared/composables/useFavorites'
import { ROUTE_PATH_PROJECTS } from '@/shared/constants'
import { USkeletonProjectCard } from '@/shared/ui'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'
import { useAuthStore } from '@/stores/modules/auth'

const router = useRouter()
const authStore = useAuthStore()

const user = computed(() => authStore.telegramUser)
const userId = computed(() => user.value?.id ? String(user.value.id) : undefined)

const { favorites, isLoading, removeFavorite } = useFavorites(userId)

const goToProject = (projectId: string) => {
  router.push(`${ROUTE_PATH_PROJECTS}/${projectId}`)
}

const handleToggleFavorite = (projectId: string, event: Event) => {
  event.stopPropagation()
  removeFavorite(projectId)
}
</script>

<template>
  <div class="q-profile-favorites">
    <div class="q-profile-favorites__header">
      <h2 class="q-profile-favorites__title">
        {{ $t('favorites.title') }}
      </h2>
    </div>

    <div v-if="isLoading" class="q-profile-favorites__list">
      <USkeletonProjectCard
        v-for="i in 3"
        :key="`favorites-skeleton-${i}`"
      />
    </div>

    <div
      v-else-if="favorites && favorites.length > 0"
      class="q-profile-favorites__list"
    >
      <div
        v-for="project in favorites"
        :key="project.id"
        class="q-profile-favorites__item"
        @click="goToProject(project.id)"
      >
        <div class="q-profile-favorites__item-header">
          <div class="q-profile-favorites__item-title-wrapper">
            <h3 class="q-profile-favorites__item-title">
              {{ project.title }}
            </h3>
            <Button
              icon="pi pi-heart-fill"
              severity="danger"
              text
              rounded
              class="q-profile-favorites__favorite-button"
              :title="$t('favorites.remove')"
              @click="handleToggleFavorite(project.id, $event)"
            />
          </div>
          <div class="q-profile-favorites__item-rating">
            <template v-if="project.score_count > 0">
              <span class="q-profile-favorites__rating-value">
                {{ project.score_count }}
              </span>
              <i class="pi pi-thumbs-up-fill q-profile-favorites__rating-star" />
            </template>
            <template v-else>
              <span class="q-profile-favorites__rating-empty">
                {{ $t('project.detail.noRatings') }}
              </span>
            </template>
          </div>
        </div>
        <p class="q-profile-favorites__item-description">
          {{ truncateText(project.description, 100) }}
        </p>
        <div v-if="project.language" class="q-profile-favorites__item-language">
          <Tag
            :value="project.language"
            class="q-profile-favorites__language-badge"
          />
        </div>
        <div class="q-profile-favorites__item-links" @click.stop>
          <a
            v-if="project.demo_url"
            :href="project.demo_url"
            target="_blank"
            rel="noopener noreferrer"
            class="q-profile-favorites__link"
          >
            {{ $t('project.demo') }}
          </a>
          <a
            v-if="project.repo_url"
            :href="project.repo_url"
            target="_blank"
            rel="noopener noreferrer"
            class="q-profile-favorites__link"
          >
            {{ $t('project.repository') }}
          </a>
        </div>
      </div>
    </div>

    <div v-else class="q-profile-favorites__empty">
      <p>{{ $t('favorites.empty') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProfileFavorites'
</style>

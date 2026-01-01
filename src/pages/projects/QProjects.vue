<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useInfiniteScroll } from '@vueuse/core'

import {
  useAllProjectsInfinite,
  useTopProjectsByRatingInfinite,
} from '@/shared/composables/useProjects'
import { USkeletonProjectCard } from '@/shared/ui'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const router = useRouter()

// Недавно добавленные проекты с бесконечной прокруткой
const recentProjectsContainer = ref<HTMLElement>()
const {
  projects: recentProjects,
  isLoading: isLoadingRecent,
  fetchNextPage: fetchNextRecentPage,
  hasNextPage: hasNextRecentPage,
  isFetchingNextPage: isFetchingNextRecentPage,
} = useAllProjectsInfinite(10)

useInfiniteScroll(
  recentProjectsContainer,
  () => {
    if (hasNextRecentPage.value && !isFetchingNextRecentPage.value) {
      fetchNextRecentPage()
    }
  },
  { distance: 10 },
)

// Топ проекты с бесконечной прокруткой
const topProjectsContainer = ref<HTMLElement>()
const {
  projects: topProjects,
  isLoading: isLoadingTop,
  fetchNextPage: fetchNextTopPage,
  hasNextPage: hasNextTopPage,
  isFetchingNextPage: isFetchingNextTopPage,
} = useTopProjectsByRatingInfinite(10)

useInfiniteScroll(
  topProjectsContainer,
  () => {
    if (hasNextTopPage.value && !isFetchingNextTopPage.value) {
      fetchNextTopPage()
    }
  },
  { distance: 10 },
)

const goToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}
</script>

<template>
  <div class="q-projects">
    <!-- Блок недавно добавленных проектов -->
    <div class="q-projects__section">
      <div class="q-projects__header">
        <h2 class="q-projects__title">
          {{ $t('project.recent') }}
        </h2>
      </div>

      <div v-if="isLoadingRecent" class="q-projects__list">
        <USkeletonProjectCard
          v-for="i in 5"
          :key="`recent-skeleton-${i}`"
        />
      </div>

      <div
        v-else-if="recentProjects && recentProjects.length > 0"
        ref="recentProjectsContainer"
        class="q-projects__list"
      >
        <div
          v-for="project in recentProjects"
          :key="project.id"
          class="q-projects__item"
          @click="goToProject(project.id)"
        >
          <div class="q-projects__item-title-wrapper">
            <h3 class="q-projects__item-title">
              {{ project.title }}
            </h3>
            <div class="q-projects__item-rating">
              <template v-if="project.score_count > 0">
                <span class="q-projects__rating-value">
                  {{ project.score_count }}
                </span>
                <i class="pi pi-star-fill q-projects__rating-star" />
              </template>
              <template v-else>
                <span class="q-projects__rating-empty">
                  {{ $t('project.detail.noRatings') }}
                </span>
              </template>
            </div>
          </div>
          <p class="q-projects__item-description">
            {{ truncateText(project.description, 100) }}
          </p>
          <div v-if="project.language" class="q-projects__item-language">
            <Tag
              :value="project.language"
              class="q-projects__language-badge"
            />
          </div>
          <div class="q-projects__item-links" @click.stop>
            <a
              v-if="project.demo_url"
              :href="project.demo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-projects__link"
            >
              {{ $t('project.demo') }}
            </a>
            <a
              v-if="project.repo_url"
              :href="project.repo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-projects__link"
            >
              {{ $t('project.repository') }}
            </a>
          </div>
        </div>
        <div v-if="isFetchingNextRecentPage" class="q-projects__loading-more">
          <USkeletonProjectCard />
        </div>
      </div>

      <div v-else class="q-projects__empty">
        <p>{{ $t('project.notFound') }}</p>
      </div>
    </div>

    <!-- Блок топ-10 проектов -->
    <div class="q-projects__section">
      <div class="q-projects__header">
        <h2 class="q-projects__title">
          {{ $t('project.top10') }}
        </h2>
      </div>

      <div v-if="isLoadingTop" class="q-projects__list">
        <USkeletonProjectCard
          v-for="i in 5"
          :key="`top-skeleton-${i}`"
        />
      </div>

      <div
        v-else-if="topProjects && topProjects.length > 0"
        ref="topProjectsContainer"
        class="q-projects__list"
      >
        <div
          v-for="project in topProjects"
          :key="project.id"
          class="q-projects__item"
          @click="goToProject(project.id)"
        >
          <div class="q-projects__item-title-wrapper">
            <h3 class="q-projects__item-title">
              {{ project.title }}
            </h3>
            <div class="q-projects__item-actions">
              <UFavoriteButton
                :project-id="project.id"
                size="small"
              />
              <div class="q-projects__item-rating">
                <template v-if="project.score_count > 0">
                  <span class="q-projects__rating-value">
                    {{ project.score_count }}
                  </span>
                  <i class="pi pi-star-fill q-projects__rating-star" />
                </template>
                <template v-else>
                  <span class="q-projects__rating-empty">
                    {{ $t('project.detail.noRatings') }}
                  </span>
                </template>
              </div>
            </div>
          </div>
          <p class="q-projects__item-description">
            {{ truncateText(project.description, 100) }}
          </p>
          <div v-if="project.language" class="q-projects__item-language">
            <Tag
              :value="project.language"
              class="q-projects__language-badge"
            />
          </div>
          <div class="q-projects__item-links" @click.stop>
            <a
              v-if="project.demo_url"
              :href="project.demo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-projects__link"
            >
              {{ $t('project.demo') }}
            </a>
            <a
              v-if="project.repo_url"
              :href="project.repo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-projects__link"
            >
              {{ $t('project.repository') }}
            </a>
          </div>
        </div>
        <div v-if="isFetchingNextTopPage" class="q-projects__loading-more">
          <USkeletonProjectCard />
        </div>
      </div>

      <div v-else class="q-projects__empty">
        <p>{{ $t('project.notFound') }}</p>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjects'
</style>

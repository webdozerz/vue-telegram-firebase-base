<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useGlobalLoader } from '@/shared/composables/useGlobalLoader'
import {
  useRecentProjects,
  useTopProjectsByRating,
} from '@/shared/composables/useProjects'
import { ROUTE_PATH_PROJECTS } from '@/shared/constants'
import { USkeletonProjectCard } from '@/shared/ui'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const router = useRouter()
const { show: showLoader, hide: hideLoader } = useGlobalLoader()
// Состояние активного таба
const activeTab = ref<'recent' | 'top'>('recent')

// Недавно добавленные проекты (5 проектов)
const {
  projects: recentProjects,
  isLoading: isLoadingRecent,
} = useRecentProjects(5)

// Топ проекты (10 проектов)
const {
  projects: topProjects,
  isLoading: isLoadingTop,
} = useTopProjectsByRating()

const goToProject = (projectId: string) => {
  router.push(`${ROUTE_PATH_PROJECTS}/${projectId}`)
}

let hideLoaderTimeout: ReturnType<typeof setTimeout> | null = null

// Отслеживаем состояние загрузки недавно добавленных проектов
watch(isLoadingRecent, (isLoading) => {
  // Очищаем предыдущий таймер, если он есть
  if (hideLoaderTimeout) {
    clearTimeout(hideLoaderTimeout)
    hideLoaderTimeout = null
  }

  if (isLoading) {
    // Показываем лоадер при начале загрузки
    showLoader()
  }
  else {
    // Скрываем лоадер через 500ms после завершения загрузки
    hideLoaderTimeout = setTimeout(() => {
      hideLoader()
      hideLoaderTimeout = null
    }, 500)
  }
}, { immediate: true })

onUnmounted(() => {
  if (hideLoaderTimeout) {
    clearTimeout(hideLoaderTimeout)
    hideLoaderTimeout = null
  }
})
</script>

<template>
  <div class="q-projects">
    <div class="q-projects__tabs">
      <button
        class="q-projects__tab"
        :class="{ 'q-projects__tab_active': activeTab === 'recent' }"
        @click="activeTab = 'recent'"
      >
        {{ $t('project.tabs.recent') }}
      </button>
      <button
        class="q-projects__tab"
        :class="{ 'q-projects__tab_active': activeTab === 'top' }"
        @click="activeTab = 'top'"
      >
        {{ $t('project.tabs.top') }}
      </button>
    </div>

    <!-- Контент проектов -->
    <div class="q-projects__content">
      <!-- Блок недавно добавленных проектов -->
      <div v-if="activeTab === 'recent'" class="q-projects__section">
        <div v-if="isLoadingRecent" class="q-projects__list">
          <USkeletonProjectCard
            v-for="i in 5"
            :key="`recent-skeleton-${i}`"
          />
        </div>

        <div
          v-else-if="recentProjects && recentProjects.length > 0"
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
                  <i class="pi pi-thumbs-up-fill q-projects__rating-star" />
                </template>
              </div>
            </div>
            <p class="q-projects__item-description">
              {{ truncateText(project.description, 100) }}
            </p>
            <div class="q-projects__item-badges">
              <div v-if="project.language" class="q-projects__item-language">
                <Tag
                  :value="project.language"
                  class="q-projects__language-badge"
                />
              </div>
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
        </div>

        <div v-else class="q-projects__empty">
          <p>{{ $t('project.notFound') }}</p>
        </div>
      </div>

      <!-- Блок топ проектов -->
      <div v-if="activeTab === 'top'" class="q-projects__section">
        <div v-if="isLoadingTop" class="q-projects__list">
          <USkeletonProjectCard
            v-for="i in 5"
            :key="`top-skeleton-${i}`"
          />
        </div>

        <div
          v-else-if="topProjects && topProjects.length > 0"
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
                <div class="q-projects__item-rating">
                  <template v-if="project.score_count > 0">
                    <span class="q-projects__rating-value">
                      {{ project.score_count }}
                    </span>
                    <i class="pi pi-thumbs-up-fill q-projects__rating-star" />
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
            <div class="q-projects__item-badges">
              <div v-if="project.language" class="q-projects__item-language">
                <Tag
                  :value="project.language"
                  class="q-projects__language-badge"
                />
              </div>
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
        </div>

        <div v-else class="q-projects__empty">
          <p>{{ $t('project.notFound') }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjects'
</style>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import type { ISearchFilters } from '@/api/services/projects/types'
import { useSearchProjects } from '@/shared/composables/useProjects'
import { programmingLanguages } from '@/shared/constants/programmingLanguages'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const router = useRouter()

const searchQuery = ref('')
const filters = ref<ISearchFilters>({
  languages: [],
})
const isFilterPanelOpen = ref(false)

const { projects, isLoading } = useSearchProjects(searchQuery, filters)

const goToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}

const clearFilters = () => {
  searchQuery.value = ''
  filters.value = {
    languages: [],
  }
  // Удаляем minRating из объекта, если он был установлен
  if ('minRating' in filters.value) {
    delete filters.value.minRating
  }
  isFilterPanelOpen.value = false
}

const hasActiveFilters = () => {
  return !!(
    searchQuery.value.trim()
    || filters.value.minRating
    || (filters.value.languages && filters.value.languages.length > 0)
  )
}

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value
}

const filterPanelRef = ref<HTMLElement | null>(null)

const handleClickOutside = (event: MouseEvent) => {
  if (
    isFilterPanelOpen.value
    && filterPanelRef.value
    && !filterPanelRef.value.contains(event.target as Node)
    && !(event.target as HTMLElement).closest('.q-search__search-bar')
  ) {
    isFilterPanelOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div class="q-search">
    <div class="q-search__header">
      <h1 class="q-search__title">
        {{ $t('search.title') }}
      </h1>
    </div>

    <div class="q-search__search-bar">
      <!-- Поле текстового поиска -->
      <InputText
        v-model="searchQuery"
        :placeholder="$t('search.searchPlaceholder')"
        class="q-search__search-input"
      />

      <!-- Кнопка фильтров -->
      <Button
        :icon="hasActiveFilters() ? 'pi pi-filter-fill' : 'pi pi-filter'"
        :severity="hasActiveFilters() ? 'success' : 'secondary'"
        rounded
        text
        @click="toggleFilterPanel"
      />
    </div>

    <!-- Панель фильтров -->
    <Transition name="filter-panel">
      <div
        v-if="isFilterPanelOpen"
        ref="filterPanelRef"
        class="q-search__filter-panel"
      >
        <div class="q-search__filters">
          <!-- Фильтр по рейтингу -->
          <div class="q-search__filter-group">
            <label class="q-search__filter-label">
              {{ $t('search.ratingFilter') }}
            </label>
            <InputNumber
              v-model="filters.minRating"
              :min="0"
              :max="1000"
              :step="1"
              :use-grouping="false"
              class="q-search__rating-input"
            />
          </div>

          <!-- Фильтр по языкам программирования -->
          <div class="q-search__filter-group">
            <label class="q-search__filter-label">
              {{ $t('search.languageFilter') }}
            </label>
            <MultiSelect
              v-model="filters.languages"
              :options="programmingLanguages"
              :placeholder="$t('forms.project.languagePlaceholder')"
              append-to="body"
              class="q-search__language-select"
            />
          </div>

          <!-- Кнопка очистки фильтров -->
          <div v-if="hasActiveFilters()" class="q-search__filter-group">
            <Button
              :label="$t('search.clearFilters')"
              severity="secondary"
              outlined
              class="q-search__clear-button"
              @click="clearFilters"
            />
          </div>
        </div>
      </div>
    </Transition>

    <!-- Результаты поиска -->
    <div class="q-search__results">
      <div v-if="isLoading" class="q-search__loading">
        <p>{{ $t('common.loading') }}</p>
      </div>

      <div v-else-if="projects && projects.length > 0" class="q-search__list">
        <div
          v-for="project in projects"
          :key="project.id"
          class="q-search__item"
          @click="goToProject(project.id)"
        >
          <div class="q-search__item-title-wrapper">
            <h3 class="q-search__item-title">
              {{ project.title }}
            </h3>
            <div class="q-search__item-rating">
              <template v-if="project.score_count > 0">
                <span class="q-search__rating-value">
                  {{ project.score_avg.toFixed(1) }}
                </span>
                <span class="q-search__rating-count">
                  ({{ project.score_count }})
                </span>
              </template>
              <template v-else>
                <span class="q-search__rating-empty">
                  {{ $t('project.detail.noRatings') }}
                </span>
              </template>
            </div>
          </div>
          <p class="q-search__item-description">
            {{ truncateText(project.description, 100) }}
          </p>
          <div v-if="project.language" class="q-search__item-language">
            <Tag
              :value="project.language"
              class="q-search__language-badge"
            />
          </div>
          <div class="q-search__item-links" @click.stop>
            <a
              v-if="project.demo_url"
              :href="project.demo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-search__link"
            >
              {{ $t('project.demo') }}
            </a>
            <a
              v-if="project.repo_url"
              :href="project.repo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-search__link"
            >
              {{ $t('project.repository') }}
            </a>
          </div>
        </div>
      </div>

      <div v-else-if="hasActiveFilters()" class="q-search__empty">
        <p>{{ $t('search.noResults') }}</p>
      </div>
      <div v-else class="q-search__empty">
        <p>{{ $t('search.startSearch') }}</p>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QSearch'
</style>

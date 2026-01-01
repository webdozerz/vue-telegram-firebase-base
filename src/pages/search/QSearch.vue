<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useInfiniteScroll } from '@vueuse/core'
import DatePicker from 'primevue/datepicker'
import Select from 'primevue/select'

import type { ISearchFilters, TSortDirection, TSortOrder } from '@/api/services/projects/types'
import { useSearchProjectsInfinite } from '@/shared/composables/useProjects'
import { programmingLanguages } from '@/shared/constants/programmingLanguages'
import { USkeletonProjectCard } from '@/shared/ui'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const router = useRouter()

// Локальные значения для редактирования (не применяются автоматически)
const localSearchQuery = ref('')
const localFilters = ref<ISearchFilters>({
  languages: [],
})
const localSortBy = ref<TSortOrder>('created_at')
const localSortDirection = ref<TSortDirection>('desc')

// Применённые значения (используются для запроса)
const appliedSearchQuery = ref('')
const appliedFilters = ref<ISearchFilters>({
  languages: [],
})
const appliedSortBy = ref<TSortOrder>('created_at')
const appliedSortDirection = ref<TSortDirection>('desc')

const isFilterPanelOpen = ref(false)
const searchContainer = ref<HTMLElement>()

const {
  projects,
  isLoading,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
} = useSearchProjectsInfinite(
  appliedSearchQuery,
  appliedFilters,
  appliedSortBy,
  appliedSortDirection,
  20,
)

useInfiniteScroll(
  searchContainer,
  () => {
    if (hasNextPage.value && !isFetchingNextPage.value) {
      fetchNextPage()
    }
  },
  { distance: 10 },
)

const goToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}

const applyFilters = () => {
  // Применяем локальные значения к применённым
  appliedSearchQuery.value = localSearchQuery.value
  appliedFilters.value = {
    languages: localFilters.value.languages ? [...localFilters.value.languages] : [],
  }
  if (localFilters.value.minRating !== undefined) {
    appliedFilters.value.minRating = localFilters.value.minRating
  }
  else {
    delete appliedFilters.value.minRating
  }
  if (localFilters.value.dateFrom) {
    appliedFilters.value.dateFrom = localFilters.value.dateFrom
  }
  else {
    delete appliedFilters.value.dateFrom
  }
  if (localFilters.value.dateTo) {
    appliedFilters.value.dateTo = localFilters.value.dateTo
  }
  else {
    delete appliedFilters.value.dateTo
  }
  appliedSortBy.value = localSortBy.value
  appliedSortDirection.value = localSortDirection.value
  // Закрываем панель фильтров после применения
  isFilterPanelOpen.value = false
}

const clearFilters = () => {
  localSearchQuery.value = ''
  localFilters.value = {
    languages: [],
  }
  if ('minRating' in localFilters.value) {
    delete localFilters.value.minRating
  }
  if ('dateFrom' in localFilters.value) {
    delete localFilters.value.dateFrom
  }
  if ('dateTo' in localFilters.value) {
    delete localFilters.value.dateTo
  }
  localSortBy.value = 'created_at'
  localSortDirection.value = 'desc'

  appliedSearchQuery.value = ''
  appliedFilters.value = {
    languages: [],
  }
  if ('minRating' in appliedFilters.value) {
    delete appliedFilters.value.minRating
  }
  if ('dateFrom' in appliedFilters.value) {
    delete appliedFilters.value.dateFrom
  }
  if ('dateTo' in appliedFilters.value) {
    delete appliedFilters.value.dateTo
  }
  appliedSortBy.value = 'created_at'
  appliedSortDirection.value = 'desc'

  isFilterPanelOpen.value = false
}

const hasActiveFilters = () => {
  return !!(
    appliedSearchQuery.value.trim()
    || appliedFilters.value.minRating
    || (appliedFilters.value.languages && appliedFilters.value.languages.length > 0)
    || appliedFilters.value.dateFrom
    || appliedFilters.value.dateTo
  )
}

const toggleFilterPanel = () => {
  isFilterPanelOpen.value = !isFilterPanelOpen.value
}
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
        v-model="localSearchQuery"
        :placeholder="$t('search.searchPlaceholder')"
        class="q-search__search-input"
        @keyup.enter="applyFilters"
      />

      <!-- Кнопка фильтров -->
      <Button
        :icon="hasActiveFilters() ? 'pi pi-filter-fill' : 'pi pi-filter'"
        :severity="hasActiveFilters() ? 'success' : 'secondary'"
        rounded
        text
        @click="toggleFilterPanel"
      />

      <!-- Панель фильтров -->
      <Transition name="filter-panel">
        <div
          v-if="isFilterPanelOpen"
          class="q-search__filter-panel"
        >
          <div class="q-search__filters">
            <!-- Фильтр по рейтингу -->
            <div class="q-search__filter-group">
              <label class="q-search__filter-label">
                {{ $t('search.ratingFilter') }}
              </label>
              <InputNumber
                v-model="localFilters.minRating"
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
                v-model="localFilters.languages"
                :options="programmingLanguages"
                :placeholder="$t('forms.project.languagePlaceholder')"
                append-to="body"
                filter
                show-clear
                :select-all="false"
                class="q-search__language-select"
              />
            </div>

            <!-- Фильтр по дате создания -->
            <div class="q-search__filter-group">
              <label class="q-search__filter-label">
                {{ $t('search.dateFrom') }}
              </label>
              <DatePicker
                v-model="localFilters.dateFrom"
                :max-date="localFilters.dateTo || new Date()"
                date-format="dd.mm.yy"
                show-icon
                show-button-bar
                class="q-search__date-input"
              />
            </div>

            <div class="q-search__filter-group">
              <label class="q-search__filter-label">
                {{ $t('search.dateTo') }}
              </label>
              <DatePicker
                v-model="localFilters.dateTo"
                :min-date="localFilters.dateFrom"
                :max-date="new Date()"
                date-format="dd.mm.yy"
                show-icon
                show-button-bar
                class="q-search__date-input"
              />
            </div>

            <!-- Сортировка -->
            <div class="q-search__filter-group">
              <label class="q-search__filter-label">
                {{ $t('search.sortBy') }}
              </label>
              <Select
                v-model="localSortBy"
                :options="[
                  { label: $t('search.sortByCreatedAt'), value: 'created_at' },
                  { label: $t('search.sortByRating'), value: 'score_count' },
                  { label: $t('search.sortByAvgRating'), value: 'score_avg' },
                ]"
                option-label="label"
                option-value="value"
                class="q-search__sort-select"
              />
            </div>

            <div class="q-search__filter-group">
              <label class="q-search__filter-label">
                {{ $t('search.sortDirection') }}
              </label>
              <Select
                v-model="localSortDirection"
                :options="[
                  { label: $t('search.sortDesc'), value: 'desc' },
                  { label: $t('search.sortAsc'), value: 'asc' },
                ]"
                option-label="label"
                option-value="value"
                class="q-search__sort-select"
              />
            </div>

            <!-- Кнопки действий -->
            <div class="q-search__filter-group q-search__filter-actions">
              <Button
                :label="$t('search.applyFilters')"
                severity="primary"
                class="q-search__apply-button"
                @click="applyFilters"
              />
              <Button
                v-if="hasActiveFilters()"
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
    </div>

    <!-- Результаты поиска -->
    <div class="q-search__results">
      <div v-if="isLoading" class="q-search__list">
        <USkeletonProjectCard
          v-for="i in 5"
          :key="`search-skeleton-${i}`"
        />
      </div>

      <div
        v-else-if="projects && projects.length > 0"
        ref="searchContainer"
        class="q-search__list"
      >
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
            <div class="q-search__item-actions">
              <UFavoriteButton
                :project-id="project.id"
                size="small"
              />
              <div class="q-search__item-rating">
                <template v-if="project.score_count > 0">
                  <span class="q-search__rating-value">
                    {{ project.score_count }}
                  </span>
                  <i class="pi pi-star-fill q-search__rating-star" />
                </template>
                <template v-else>
                  <span class="q-search__rating-empty">
                    {{ $t('project.detail.noRatings') }}
                  </span>
                </template>
              </div>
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
        <div v-if="isFetchingNextPage" class="q-search__loading-more">
          <USkeletonProjectCard />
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

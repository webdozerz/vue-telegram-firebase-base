<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const sortOptions = computed(() => [
  { label: t('pages.index.sort.popular'), value: 'popular' },
  { label: t('pages.index.sort.best'), value: 'best' },
  { label: t('pages.index.sort.newest'), value: 'newest' }
] as const)

const selectedSort = ref<'newest' | 'popular' | 'best'>('popular')
const searchQuery = ref('')
const selectedTags = ref<string[]>([])

// Популярные теги (можно будет получать из API в будущем)
const popularTags = ref<string[]>([])

// Загружаем популярные теги из всех проектов
onMounted(async () => {
  try {
    const response = await $fetch<{ projects: Array<{ tags?: string[] | null }> }>('/api/projects', {
      query: { limit: '100' }
    })
    const allTags = new Set<string>()
    response.projects.forEach((project) => {
      if (project.tags && Array.isArray(project.tags)) {
        project.tags.forEach(tag => allTags.add(tag as string))
      }
    })
    popularTags.value = Array.from(allTags).slice(0, 10)
  } catch (error) {
    console.error(t('project.errorLoadingTags'), error)
  }
})

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag)
  if (index > -1) {
    selectedTags.value.splice(index, 1)
  } else {
    selectedTags.value.push(tag)
  }
}
</script>

<template>
  <div class="min-h-screen pb-20">
    <div class="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div class="container mx-auto px-4 py-4 space-y-4">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            {{ $t('pages.index.title') }}
          </h1>
          <USelectMenu
            v-model="selectedSort"
            :options="sortOptions"
            option-attribute="label"
            value-attribute="value"
            size="sm"
          />
        </div>

        <!-- Поиск -->
        <UInput
          v-model="searchQuery"
          :placeholder="$t('pages.index.searchPlaceholder')"
          icon="i-lucide-search"
          size="md"
          :debounce="300"
        />

        <!-- Фильтр по тегам -->
        <div
          v-if="popularTags.length > 0"
          class="flex flex-wrap gap-2"
        >
          <UBadge
            v-for="tag in popularTags"
            :key="tag"
            :color="selectedTags.includes(tag) ? 'primary' : 'neutral'"
            variant="subtle"
            class="cursor-pointer"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </UBadge>
        </div>

        <!-- Выбранные теги -->
        <div
          v-if="selectedTags.length > 0"
          class="flex items-center gap-2 flex-wrap"
        >
          <span class="text-sm text-gray-600 dark:text-gray-400">{{ $t('pages.index.selectedTags') }}</span>
          <UBadge
            v-for="tag in selectedTags"
            :key="tag"
            color="primary"
            variant="solid"
            class="cursor-pointer"
            @click="toggleTag(tag)"
          >
            {{ tag }}
            <UIcon
              name="i-lucide-x"
              class="w-3 h-3 ml-1"
            />
          </UBadge>
          <UButton
            size="xs"
            color="neutral"
            variant="ghost"
            @click="selectedTags = []"
          >
            {{ $t('common.clear') }}
          </UButton>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-6">
      <ProjectList
        :sort="selectedSort"
        :search="searchQuery"
        :tags="selectedTags.length > 0 ? selectedTags : undefined"
      />
    </div>
  </div>
</template>

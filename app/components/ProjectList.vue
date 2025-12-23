<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import type { ProjectWithAuthor } from '../types/firestore.types'

interface Props {
  userId?: string
  sort?: 'popular' | 'best' | 'newest'
  search?: string
  tags?: string[]
  limit?: number
}

const props = withDefaults(defineProps<Props>(), {
  userId: undefined,
  sort: 'newest',
  search: undefined,
  tags: undefined,
  limit: 20
})

const projects = ref<ProjectWithAuthor[]>([])
const isLoading = ref(false)
const hasMore = ref(true)
const currentPage = ref(1)
const nextCursor = ref<string | null>(null)

interface ProjectsResponse {
  projects: ProjectWithAuthor[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    nextCursor: string | null
  }
}

const loadProjects = async (page: number = 1, cursor: string | null = null) => {
  if (isLoading.value) return

  try {
    isLoading.value = true

    const query: Record<string, string> = {
      page: page.toString(),
      limit: props.limit.toString(),
      sort: props.sort
    }

    if (props.search && props.search.trim()) {
      query.search = props.search.trim()
    }

    if (props.tags && props.tags.length > 0) {
      query.tags = props.tags.join(',')
    }

    if (cursor) {
      query.startAfter = cursor
    }

    // Используем правильный endpoint в зависимости от наличия userId
    const endpoint = props.userId
      ? `/api/projects/user/${props.userId}`
      : '/api/projects'

    const response = await $fetch<ProjectsResponse>(endpoint, {
      query
    })

    if (page === 1) {
      projects.value = response.projects
    } else {
      projects.value.push(...response.projects)
    }

    nextCursor.value = response.pagination.nextCursor
    hasMore.value = !!response.pagination.nextCursor
    currentPage.value = page
  } catch (error) {
    console.error('Ошибка загрузки проектов:', error)
  } finally {
    isLoading.value = false
  }
}

const loadMore = () => {
  if (!hasMore.value || isLoading.value) return
  loadProjects(currentPage.value + 1, nextCursor.value)
}

const refresh = () => {
  projects.value = []
  currentPage.value = 1
  nextCursor.value = null
  hasMore.value = true
  loadProjects(1)
}

onMounted(() => {
  loadProjects(1)
})

watch(() => [props.userId, props.sort, props.search, props.tags], () => {
  refresh()
}, { deep: true })
</script>

<template>
  <div class="space-y-4">
    <div
      v-if="projects.length === 0 && !isLoading"
      class="flex flex-col items-center justify-center py-12 text-center"
    >
      <UIcon
        name="i-lucide-folder-open"
        class="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4"
      />
      <p class="text-gray-600 dark:text-gray-400">
        {{ $t('project.notFound') }}
      </p>
    </div>

    <div
      v-else
      class="space-y-4"
    >
      <ProjectCard
        v-for="project in projects"
        :key="(project.id as string)"
        :project="project"
      />

      <div
        v-if="isLoading"
        class="flex justify-center py-8"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="w-6 h-6 animate-spin text-primary-600"
        />
      </div>

      <div
        v-else-if="hasMore"
        class="flex justify-center py-4"
      >
        <UButton
          color="primary"
          variant="ghost"
          @click="loadMore"
        >
          {{ $t('common.loadMore') }}
        </UButton>
      </div>
    </div>
  </div>
</template>

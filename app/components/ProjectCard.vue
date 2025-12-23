<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ProjectWithAuthor } from '../types/firestore.types'

interface Props {
  project: ProjectWithAuthor
}

defineProps<Props>()
const { locale } = useI18n()

const formatDate = (dateString: string | null) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatRating = (rating: number | null) => {
  if (rating === null || rating === undefined) return '—'
  return rating.toFixed(1)
}
</script>

<template>
  <UCard
    class="hover:shadow-lg transition-shadow cursor-pointer"
  >
    <template #header>
      <div class="p-4 pb-2">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2">
            {{ project.title || $t('common.noTitle') }}
          </h3>
          <div
            v-if="project.score_avg !== null && project.score_avg !== undefined"
            class="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 flex-shrink-0"
          >
            <UIcon
              name="i-lucide-star"
              class="w-4 h-4 text-yellow-500"
            />
            <span class="font-medium">{{ formatRating(project.score_avg as number | null) }}</span>
            <span
              v-if="project.score_count"
              class="text-xs text-gray-500 dark:text-gray-500"
            >
              ({{ project.score_count }})
            </span>
          </div>
        </div>
      </div>
    </template>

    <div class="space-y-3 p-4">
      <p
        v-if="project.description"
        class="text-sm text-gray-600 dark:text-gray-400 line-clamp-3"
      >
        {{ project.description }}
      </p>

      <div
        v-if="project.tags && Array.isArray(project.tags) && project.tags.length > 0"
        class="flex flex-wrap gap-2"
      >
        <UBadge
          v-for="tag in (project.tags as string[]).slice(0, 3)"
          :key="tag"
          color="neutral"
          variant="subtle"
          size="sm"
        >
          {{ tag }}
        </UBadge>
        <UBadge
          v-if="Array.isArray(project.tags) && project.tags.length > 3"
          color="neutral"
          variant="subtle"
          size="sm"
        >
          +{{ (project.tags as string[]).length - 3 }}
        </UBadge>
      </div>

      <div class="flex items-center justify-between pt-2 border-t border-gray-200 dark:border-gray-800">
        <div class="flex items-center gap-2">
          <UAvatar
            v-if="project.owner?.avatar_url"
            :src="project.owner.avatar_url"
            :alt="project.owner.display_name || project.owner.username || $t('common.user')"
            size="sm"
          />
          <UAvatar
            v-else
            :alt="project.owner?.display_name || project.owner?.username || $t('common.user')"
            size="sm"
          />
          <div class="flex flex-col">
            <span class="text-sm font-medium text-gray-900 dark:text-white">
              {{ project.owner?.display_name || project.owner?.username || $t('common.unknownAuthor') }}
            </span>
            <span class="text-xs text-gray-500 dark:text-gray-500">
              {{ formatDate(project.created_at as string | null) }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <UButton
            v-if="project.demo_url"
            :to="project.demo_url"
            target="_blank"
            icon="i-lucide-external-link"
            size="xs"
            color="primary"
            variant="ghost"
            @click.stop
          />
          <UButton
            v-if="project.repo_url"
            :to="project.repo_url"
            target="_blank"
            icon="i-lucide-github"
            size="xs"
            color="neutral"
            variant="ghost"
            @click.stop
          />
        </div>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAllProjects } from '@/shared/composables/useProjects'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const router = useRouter()
const { projects, isLoading } = useAllProjects()

const goToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}
</script>

<template>
  <div class="q-projects">
    <div class="q-projects__header">
      <h1 class="q-projects__title">
        {{ $t('navigation.projects') }}
      </h1>
    </div>

    <div v-if="isLoading" class="q-projects__loading">
      <p>{{ $t('common.loading') }}</p>
    </div>

    <div v-else-if="projects && projects.length > 0" class="q-projects__list">
      <div
        v-for="project in projects"
        :key="project.id"
        class="q-projects__item"
        @click="goToProject(project.id)"
      >
        <h3 class="q-projects__item-title">
          {{ project.title }}
        </h3>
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
    </div>

    <div v-else class="q-projects__empty">
      <p>{{ $t('project.notFound') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjects'
</style>

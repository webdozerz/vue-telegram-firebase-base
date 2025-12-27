<script setup lang="ts">
import useI18n from '@/shared/composables/useI18n'
import { useAllProjects } from '@/shared/composables/useProjects'

const { t } = useI18n()
const { projects, isLoading } = useAllProjects()
</script>

<template>
  <div class="q-projects">
    <div class="q-projects__header">
      <h1 class="q-projects__title">
        {{ t('navigation.projects') }}
      </h1>
    </div>

    <div v-if="isLoading" class="q-projects__loading">
      <p>{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="projects && projects.length > 0" class="q-projects__list">
      <div
        v-for="project in projects"
        :key="project.id"
        class="q-projects__item"
      >
        <h3 class="q-projects__item-title">
          {{ project.title }}
        </h3>
        <p class="q-projects__item-description">
          {{ project.description }}
        </p>
        <div v-if="project.tags && project.tags.length > 0" class="q-projects__item-tags">
          <Tag
            v-for="tag in project.tags"
            :key="tag"
            :value="tag"
            class="q-projects__tag"
          />
        </div>
        <div class="q-projects__item-links">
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
      <p>{{ t('project.notFound') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjects'
</style>

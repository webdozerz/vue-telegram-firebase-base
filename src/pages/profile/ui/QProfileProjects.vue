<script setup lang="ts">
import { computed, ref } from 'vue'

import useI18n from '@/shared/composables/useI18n'
import { useProjects } from '@/shared/composables/useProjects'
import { useAuthStore } from '@/stores/modules/auth'

import QProfileCreateProject from './QProfileCreateProject.vue'

const authStore = useAuthStore()
const { t } = useI18n()

const user = computed(() => authStore.telegramUser)
const ownerId = computed(() => user.value?.id ? Number(user.value.id) : undefined)

const { projects, isLoading } = useProjects(ownerId)

const isCreateDialogVisible = ref(false)

function openCreateDialog() {
  isCreateDialogVisible.value = true
}

function closeCreateDialog() {
  isCreateDialogVisible.value = false
}
</script>

<template>
  <div class="q-profile-projects">
    <div class="q-profile-projects__header">
      <h2 class="q-profile-projects__title">
        {{ t('pages.profile.title') }}
      </h2>
      <Button
        :label="t('pages.profile.createProject')"
        icon="pi pi-plus"
        @click="openCreateDialog"
      />
    </div>

    <div v-if="isLoading" class="q-profile-projects__loading">
      <p>{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="projects && projects.length > 0" class="q-profile-projects__list">
      <div
        v-for="project in projects"
        :key="project.id"
        class="q-profile-projects__item"
      >
        <h3 class="q-profile-projects__item-title">
          {{ project.title }}
        </h3>
        <p class="q-profile-projects__item-description">
          {{ project.description }}
        </p>
        <div v-if="project.tags && project.tags.length > 0" class="q-profile-projects__item-tags">
          <Tag
            v-for="tag in project.tags"
            :key="tag"
            :value="tag"
            class="q-profile-projects__tag"
          />
        </div>
        <div class="q-profile-projects__item-links">
          <a
            v-if="project.demo_url"
            :href="project.demo_url"
            target="_blank"
            rel="noopener noreferrer"
            class="q-profile-projects__link"
          >
            Demo
          </a>
          <a
            v-if="project.repo_url"
            :href="project.repo_url"
            target="_blank"
            rel="noopener noreferrer"
            class="q-profile-projects__link"
          >
            Repository
          </a>
        </div>
      </div>
    </div>

    <div v-else class="q-profile-projects__empty">
      <p>{{ t('project.notFound') }}</p>
    </div>

    <QProfileCreateProject
      v-model:visible="isCreateDialogVisible"
      @close="closeCreateDialog"
    />
  </div>
</template>

<style lang="sass" scoped>
@use './QProfileProjects'
</style>

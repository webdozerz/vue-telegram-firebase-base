<script setup lang="ts">
import { computed, ref } from 'vue'

import useI18n from '@/shared/composables/useI18n'
import { useProjects } from '@/shared/composables/useProjects'
import { useAuthStore } from '@/stores/modules/auth'

import QProfileProjectDialog from './QProfileProjectDialog.vue'

const authStore = useAuthStore()
const { t } = useI18n()

const user = computed(() => authStore.telegramUser)
const ownerId = computed(() => user.value?.id ? String(user.value.id) : undefined)

const { projects, isLoading } = useProjects(ownerId)

const isCreateDialogVisible = ref(false)
const editingProjectId = ref<string | undefined>(undefined)
const isEditDialogVisible = ref(false)

function openCreateDialog() {
  editingProjectId.value = undefined
  isCreateDialogVisible.value = true
}

function closeCreateDialog() {
  isCreateDialogVisible.value = false
  editingProjectId.value = undefined
}

function openEditDialog(projectId: string) {
  editingProjectId.value = projectId
  isEditDialogVisible.value = true
}

function closeEditDialog() {
  isEditDialogVisible.value = false
  editingProjectId.value = undefined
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
        <div class="q-profile-projects__item-title-wrapper">
          <h3 class="q-profile-projects__item-title">
            {{ project.title }}
          </h3>
          <Button
            icon="pi pi-pencil"
            severity="secondary"
            text
            rounded
            class="q-profile-projects__edit-button"
            @click="openEditDialog(project.id)"
          />
        </div>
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

    <QProfileProjectDialog
      v-model:visible="isCreateDialogVisible"
      mode="create"
      @close="closeCreateDialog"
    />
    <QProfileProjectDialog
      v-model:visible="isEditDialogVisible"
      mode="edit"
      :project-id="editingProjectId"
      @close="closeEditDialog"
    />
  </div>
</template>

<style lang="sass" scoped>
@use './QProfileProjects'
</style>

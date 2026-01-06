<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import Select from 'primevue/select'

import { Projects, Users } from '@/api/services'
import type { IProject } from '@/api/services/projects/types'
import type { IUser } from '@/api/services/users/types'
import { useAdmin } from '@/shared/composables/useAdmin'
import { ROUTE_PATH_ADMIN_CREATE_PROJECT, ROUTE_PATH_PROJECTS } from '@/shared/constants'
import { showError, showSuccess } from '@/shared/utils/toast-helper/toastHelper'

const router = useRouter()
const { isAdmin } = useAdmin()
const queryClient = useQueryClient()

// Проверка прав администратора
if (!isAdmin.value) {
  router.push('/')
}

// Получаем все проекты
const {
  data: projects,
  isLoading: isLoadingProjects,
} = useQuery({
  queryKey: ['projects', 'all'],
  queryFn: () => Projects.getAllProjects(),
})

// Получаем всех пользователей для выбора владельца
const {
  data: users,
  isLoading: isLoadingUsers,
  refetch: refetchUsers,
} = useQuery({
  queryKey: ['users', 'all'],
  queryFn: () => Users.getAllUsers(),
  staleTime: 0, // Всегда получать свежие данные
  gcTime: 0, // Не кэшировать данные
})

// Фильтр: показывать только системные проекты без владельца
const systemProjects = computed(() => {
  if (!projects.value)
    return []
  return projects.value.filter(p => p.added_by_system && !p.owner_id)
})

// Состояние для диалога назначения владельца
const showAssignOwnerDialog = ref(false)
const selectedProject = ref<IProject | null>(null)
const selectedOwnerId = ref<string | null>(null)

// Mutation для обновления владельца проекта
const updateOwnerMutation = useMutation({
  mutationFn: ({ projectId, ownerId }: { projectId: string, ownerId: string }) =>
    Projects.updateProjectOwner(projectId, ownerId),
  onSuccess: () => {
    showSuccess('admin.projects.ownerAssigned')
    queryClient.invalidateQueries({ queryKey: ['projects'] })
    queryClient.invalidateQueries({ queryKey: ['users'] })
    showAssignOwnerDialog.value = false
    selectedProject.value = null
    selectedOwnerId.value = null
  },
  onError: (error) => {
    console.error('[Admin] ❌ Ошибка при назначении владельца:', error)
    showError('admin.projects.ownerAssignError')
  },
})

// Computed для проверки состояния загрузки
const isAssigningOwner = computed(() => !!updateOwnerMutation.isPending.value)

const openAssignOwnerDialog = (project: IProject) => {
  selectedProject.value = project
  selectedOwnerId.value = null
  showAssignOwnerDialog.value = true
  // Принудительно обновляем список пользователей при открытии диалога
  refetchUsers()
}

const assignOwner = () => {
  if (!selectedProject.value || !selectedOwnerId.value) {
    return
  }
  updateOwnerMutation.mutate({
    projectId: selectedProject.value.id,
    ownerId: selectedOwnerId.value,
  })
}

const goToCreateProject = () => {
  router.push(ROUTE_PATH_ADMIN_CREATE_PROJECT)
}

const goToProject = (projectId: string) => {
  router.push(`${ROUTE_PATH_PROJECTS}/${projectId}`)
}

const getUserDisplayName = (user: IUser) => {
  return user.display_name || user.username || user.telegram_id || user.id
}
</script>

<template>
  <div class="q-admin-projects">
    <div class="q-admin-projects__header">
      <h1 class="q-admin-projects__title">
        {{ $t('admin.projects.title') }}
      </h1>
      <Button
        :label="$t('admin.projects.createSystemProject')"
        icon="pi pi-plus"
        @click="goToCreateProject"
      />
    </div>

    <div v-if="isLoadingProjects" class="q-admin-projects__loading">
      <p>{{ $t('common.loading') }}</p>
    </div>

    <div v-else-if="systemProjects.length === 0" class="q-admin-projects__empty">
      <p>{{ $t('admin.projects.noSystemProjects') }}</p>
    </div>

    <div v-else class="q-admin-projects__list">
      <div
        v-for="project in systemProjects"
        :key="project.id"
        class="q-admin-projects__item"
      >
        <div class="q-admin-projects__item-content">
          <h3 class="q-admin-projects__item-title" @click="goToProject(project.id)">
            {{ project.title }}
          </h3>
          <p class="q-admin-projects__item-description">
            {{ project.description }}
          </p>
          <div class="q-admin-projects__item-meta">
            <Tag
              v-if="project.language"
              :value="project.language"
              class="q-admin-projects__item-language"
            />
            <Tag
              :value="$t('project.addedBySystem')"
              severity="info"
              class="q-admin-projects__item-system-badge"
            />
          </div>
        </div>
        <div class="q-admin-projects__item-actions">
          <Button
            :label="$t('admin.projects.assignOwner')"
            icon="pi pi-user-plus"
            severity="success"
            @click="openAssignOwnerDialog(project)"
          />
        </div>
      </div>
    </div>

    <!-- Диалог назначения владельца -->
    <Dialog
      v-model:visible="showAssignOwnerDialog"
      :header="$t('admin.projects.assignOwnerDialogTitle')"
      :modal="true"
      :style="{ width: '90vw', maxWidth: '500px' }"
    >
      <div v-if="selectedProject" class="q-admin-projects__assign-dialog">
        <p class="q-admin-projects__assign-project-info">
          <strong>{{ $t('admin.projects.project') }}:</strong> {{ selectedProject.title }}
        </p>

        <div class="q-admin-projects__assign-form">
          <label class="q-admin-projects__assign-label">
            {{ $t('admin.projects.selectOwner') }}
          </label>
          <Select
            v-model="selectedOwnerId"
            :options="users || []"
            option-value="id"
            :placeholder="$t('admin.projects.selectOwnerPlaceholder')"
            :loading="!!isLoadingUsers"
            class="q-admin-projects__assign-select"
            filter
            :filter-placeholder="$t('admin.projects.searchUser')"
            :filter-fields="['display_name', 'username', 'telegram_id', 'id']"
          >
            <template #value="slotProps">
              <span v-if="slotProps.value">
                {{ getUserDisplayName(users?.find(u => u.id === slotProps.value) || { id: slotProps.value } as IUser) }}
              </span>
            </template>
            <template #option="slotProps">
              <div class="q-admin-projects__user-option">
                <span class="q-admin-projects__user-name">
                  {{ getUserDisplayName(slotProps.option) }}
                </span>
                <span v-if="slotProps.option.username" class="q-admin-projects__user-username">
                  @{{ slotProps.option.username }}
                </span>
              </div>
            </template>
          </Select>
        </div>
      </div>

      <template #footer>
        <Button
          :label="$t('common.cancel')"
          severity="secondary"
          text
          @click="showAssignOwnerDialog = false"
        />
        <Button
          :label="$t('admin.projects.assign')"
          :disabled="!selectedOwnerId || isAssigningOwner"
          :loading="isAssigningOwner"
          @click="assignOwner"
        />
      </template>
    </Dialog>
  </div>
</template>

<style lang="sass" scoped>
@use './QAdminProjects'
</style>

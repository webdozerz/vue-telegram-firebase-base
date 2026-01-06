<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import { toTypedSchema } from '@vee-validate/yup'
import Select from 'primevue/select'
import ToggleSwitch from 'primevue/toggleswitch'
import { useField, useForm } from 'vee-validate'

import { Projects } from '@/api/services'
import type { ICreateProject } from '@/api/services/projects/types'
import { useAdmin } from '@/shared/composables/useAdmin'
import { ROUTE_PATH_ADMIN_PROJECTS } from '@/shared/constants'
import { getTechStackGroups } from '@/shared/constants/programmingLanguages'
import { showError, showSuccess } from '@/shared/utils/toast-helper/toastHelper'
import { createProjectSchema } from '@/validations/schemas/project'

const router = useRouter()
const { isAdmin } = useAdmin()
const queryClient = useQueryClient()

// Проверка прав администратора
if (!isAdmin.value) {
  router.push('/')
}

const schema = toTypedSchema(createProjectSchema())

const form = useForm({
  validationSchema: schema,
  initialValues: {
    title: '',
    description: '',
    language: '',
    demo_url: '',
    repo_url: '',
    comments_disabled: false,
  },
})

// Интеграция полей с vee-validate через useField
const { value: title, errorMessage: titleError } = useField<string>('title')
const { value: description, errorMessage: descriptionError } = useField<string>('description')
const { value: language, handleChange: handleLanguageChange, errorMessage: languageError } = useField<string>('language')
const { value: demoUrl, errorMessage: demoUrlError } = useField<string | null>('demo_url')
const { value: repoUrl, errorMessage: repoUrlError } = useField<string>('repo_url')
const { value: commentsDisabled } = useField<boolean>('comments_disabled')

// Computed для Select с поддержкой v-model и vee-validate
const languageModel = computed({
  get: () => language.value,
  set: value => handleLanguageChange(value),
})

const techStackGroups = computed(() => getTechStackGroups())

// Mutation для создания системного проекта
const createMutation = useMutation({
  mutationFn: async (data: ICreateProject) => {
    try {
      console.log('[Admin] 🔄 Начало создания проекта...')
      const result = await Projects.createProject(data)
      console.log('[Admin] ✅ Проект успешно создан:', result.id)
      return result
    }
    catch (error) {
      console.error('[Admin] ❌ Ошибка в mutationFn:', error)
      throw error
    }
  },
  onSuccess: () => {
    console.log('[Admin] ✅ onSuccess вызван')
    showSuccess('admin.projects.createSuccess')
    queryClient.invalidateQueries({ queryKey: ['projects'] })
    router.push(ROUTE_PATH_ADMIN_PROJECTS)
  },
  onError: (error) => {
    console.error('[Admin] ❌ Ошибка при создании системного проекта:', error)
    showError('admin.projects.createError')
  },
  onSettled: () => {
    console.log('[Admin] 🔄 onSettled вызван - мутация завершена')
  },
})

// Computed для проверки состояния загрузки
const isCreating = computed(() => !!createMutation.isPending.value)

function handleSubmit() {
  form.handleSubmit(async (values) => {
    console.log('[Admin] 🚀 Создание системного проекта...')
    console.log('[Admin] 📋 Данные формы:', {
      title: values.title,
      description: values.description,
      language: values.language,
      demo_url: values.demo_url,
      repo_url: values.repo_url,
    })

    const projectData: ICreateProject = {
      title: values.title,
      description: values.description,
      language: values.language,
      demo_url: values.demo_url || null,
      repo_url: values.repo_url,
      owner_id: null, // Системный проект без владельца
      added_by_system: true, // Флаг системного проекта
      comments_disabled: values.comments_disabled || false,
    }

    console.log('[Admin] 📤 Отправка данных системного проекта в Firestore:', projectData)

    createMutation.mutate(projectData)
  })()
}

function handleCancel() {
  router.push(ROUTE_PATH_ADMIN_PROJECTS)
}
</script>

<template>
  <div class="q-admin-create-project">
    <div class="q-admin-create-project__header">
      <h1 class="q-admin-create-project__title">
        {{ $t('admin.projects.createSystemProject') }}
      </h1>
      <Button
        :label="$t('common.cancel')"
        severity="secondary"
        text
        @click="handleCancel"
      />
    </div>

    <div class="q-admin-create-project__info">
      <Message severity="info" :closable="false">
        {{ $t('admin.projects.createSystemProjectInfo') }}
      </Message>
    </div>

    <form class="q-admin-create-project__form" @submit.prevent="handleSubmit">
      <div class="q-admin-create-project__field">
        <label class="q-admin-create-project__label">
          {{ $t('forms.project.nameLabel') }} *
        </label>
        <InputText
          v-model="title"
          :placeholder="$t('forms.project.namePlaceholder')"
          :invalid="!!titleError"
          class="q-admin-create-project__input"
        />
        <small v-if="titleError" class="q-admin-create-project__error">
          {{ titleError }}
        </small>
      </div>

      <div class="q-admin-create-project__field">
        <label class="q-admin-create-project__label">
          {{ $t('forms.project.descriptionLabel') }} *
        </label>
        <Textarea
          v-model="description"
          :placeholder="$t('forms.project.descriptionPlaceholder')"
          :invalid="!!descriptionError"
          :rows="5"
          class="q-admin-create-project__textarea"
        />
        <small v-if="descriptionError" class="q-admin-create-project__error">
          {{ descriptionError }}
        </small>
      </div>

      <div class="q-admin-create-project__field">
        <label class="q-admin-create-project__label">
          {{ $t('forms.project.languageLabel') }} *
        </label>
        <Select
          v-model="languageModel"
          :options="techStackGroups"
          option-label="label"
          option-value="value"
          option-group-label="label"
          option-group-children="items"
          :placeholder="$t('forms.project.languagePlaceholder')"
          :invalid="!!languageError"
          class="q-admin-create-project__select"
          filter
          append-to="body"
        />
        <small v-if="languageError" class="q-admin-create-project__error">
          {{ languageError }}
        </small>
      </div>

      <div class="q-admin-create-project__field">
        <label class="q-admin-create-project__label">
          {{ $t('forms.project.demoUrlLabel') }}
        </label>
        <InputText
          v-model="demoUrl"
          placeholder="https://example.com"
          :invalid="!!demoUrlError"
          class="q-admin-create-project__input"
        />
        <small v-if="demoUrlError" class="q-admin-create-project__error">
          {{ demoUrlError }}
        </small>
      </div>

      <div class="q-admin-create-project__field">
        <label class="q-admin-create-project__label">
          {{ $t('forms.project.repoUrlLabel') }} *
        </label>
        <InputText
          v-model="repoUrl"
          placeholder="https://github.com/user/repo"
          :invalid="!!repoUrlError"
          class="q-admin-create-project__input"
        />
        <small v-if="repoUrlError" class="q-admin-create-project__error">
          {{ repoUrlError }}
        </small>
      </div>

      <div class="q-admin-create-project__field">
        <div class="q-admin-create-project__toggle-wrapper">
          <label for="comments_disabled" class="q-admin-create-project__toggle-label">
            {{ $t('forms.project.commentsDisabledLabel') }}
          </label>
          <ToggleSwitch
            v-model="commentsDisabled"
            input-id="comments_disabled"
            class="q-admin-create-project__toggle"
          />
        </div>
      </div>

      <div class="q-admin-create-project__actions">
        <Button
          :label="$t('common.cancel')"
          severity="secondary"
          text
          @click="handleCancel"
        />
        <Button
          :label="$t('admin.projects.create')"
          type="submit"
          :loading="isCreating"
          :disabled="isCreating"
        />
      </div>
    </form>
  </div>
</template>

<style lang="sass" scoped>
@use './QAdminCreateProject'
</style>

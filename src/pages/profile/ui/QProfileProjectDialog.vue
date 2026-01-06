<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { toTypedSchema } from '@vee-validate/yup'
import { getAuth } from 'firebase/auth'
import Select from 'primevue/select'
import ToggleSwitch from 'primevue/toggleswitch'
import { useField, useForm } from 'vee-validate'

import { Projects } from '@/api/services'
import type { ICreateProject } from '@/api/services/projects/types'
import { useProjects } from '@/shared/composables/useProjects'
import useTelegram from '@/shared/composables/useTelegram'
import { getTechStackGroups } from '@/shared/constants/programmingLanguages'
import { showError } from '@/shared/utils/toast-helper/toastHelper'
import { createProjectSchema } from '@/validations/schemas/project'

interface Props {
  visible: boolean
  mode?: 'create' | 'edit'
  projectId?: string | undefined
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'close'): void
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'create',
})

const emit = defineEmits<Emits>()

const { t } = useI18n()
const auth = getAuth()
const telegram = useTelegram()

// Используем Firebase Auth UID вместо Telegram ID
const ownerId = computed(() => auth.currentUser?.uid)

const { createProjectAsync, updateProjectAsync, isCreating, isUpdating } = useProjects()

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
const { value: title, handleChange: handleTitleChange, errorMessage: titleError } = useField<string>('title')
const { value: description, handleChange: handleDescriptionChange, errorMessage: descriptionError } = useField<string>('description')
const { value: language, handleChange: handleLanguageChange, errorMessage: languageError } = useField<string>('language')
const { value: demoUrl, handleChange: handleDemoUrlChange, errorMessage: demoUrlError } = useField<string | null>('demo_url')
const { value: repoUrl, handleChange: handleRepoUrlChange, errorMessage: repoUrlError } = useField<string>('repo_url')
const { value: commentsDisabled } = useField<boolean>('comments_disabled')

// Computed для Select с поддержкой v-model и vee-validate
const languageModel = computed({
  get: () => language.value,
  set: value => handleLanguageChange(value),
})

const isLoadingProject = ref(false)

// Загрузка данных проекта для редактирования
async function loadProjectData() {
  if (props.mode === 'edit' && props.projectId) {
    isLoadingProject.value = true
    try {
      const project = await Projects.getProjectById(props.projectId)
      if (project) {
        form.setValues({
          title: project.title,
          description: project.description,
          language: project.language || '',
          demo_url: project.demo_url || '',
          repo_url: project.repo_url || '',
          comments_disabled: project.comments_disabled || false,
        })
      }
    }
    catch (error) {
      console.error('[Project] ❌ Ошибка при загрузке проекта:', error)
      showError(t('forms.project.validation.loadError') || 'Ошибка при загрузке проекта')
    }
    finally {
      isLoadingProject.value = false
    }
  }
}

// Загружаем данные проекта при открытии диалога в режиме редактирования
watch(() => props.visible, (newVisible) => {
  if (newVisible && props.mode === 'edit' && props.projectId) {
    loadProjectData()
  }
  else if (!newVisible) {
    form.resetForm()
  }
})

// Загружаем данные при изменении projectId
watch(() => props.projectId, () => {
  if (props.visible && props.mode === 'edit' && props.projectId) {
    loadProjectData()
  }
})

function handleSubmit() {
  form.handleSubmit(async (values) => {
    const isEditMode = props.mode === 'edit' && props.projectId

    console.log(`[Project] 🚀 Начало ${isEditMode ? 'обновления' : 'создания'} проекта...`)
    console.log('[Project] 📋 Данные формы:', {
      title: values.title,
      description: values.description,
      language: values.language,
      demo_url: values.demo_url,
      repo_url: values.repo_url,
    })

    // Проверяем авторизацию
    const currentUser = auth.currentUser
    if (!currentUser || !ownerId.value) {
      console.error('[Project] ❌ Пользователь не авторизован:', {
        hasCurrentUser: !!currentUser,
        ownerId: ownerId.value,
        authState: auth.currentUser ? 'authenticated' : 'not authenticated',
      })
      showError(t('forms.project.validation.authError') || 'Вы не авторизованы. Пожалуйста, обновите страницу.')
      return
    }

    console.log('[Project] ✅ Пользователь авторизован:', {
      uid: currentUser.uid,
      ownerId: ownerId.value,
    })

    try {
      if (isEditMode) {
        // Режим редактирования
        const updateData = {
          title: values.title,
          description: values.description,
          language: values.language,
          demo_url: values.demo_url || null,
          repo_url: values.repo_url,
          comments_disabled: values.comments_disabled || false,
        }

        console.log('[Project] 📤 Отправка данных проекта на обновление в Firestore:', updateData)

        const updatedProject = await updateProjectAsync({ id: props.projectId!, data: updateData })
        console.log('[Project] ✅ Проект успешно обновлен:', {
          id: updatedProject.id,
          title: updatedProject.title,
        })
      }
      else {
        // Режим создания
        // Получаем данные Telegram пользователя из initDataUnsafe
        const telegramUser = telegram.initDataUnsafe.value?.user

        const projectData: ICreateProject = {
          title: values.title,
          description: values.description,
          language: values.language,
          demo_url: values.demo_url || null,
          repo_url: values.repo_url,
          owner_id: ownerId.value,
          comments_disabled: values.comments_disabled || false,
          ...(telegramUser && { telegramUserData: telegramUser }),
        }

        console.log('[Project] 📤 Отправка данных проекта в Firestore:', {
          ...projectData,
          hasTelegramUserData: !!telegramUser,
          telegramUserId: telegramUser?.id,
        })

        const createdProject = await createProjectAsync(projectData)
        console.log('[Project] ✅ Проект успешно создан:', {
          id: createdProject.id,
          title: createdProject.title,
        })
      }

      form.resetForm()
      emit('update:visible', false)
      emit('close')
    }
    catch (error) {
      console.error(`[Project] ❌ Ошибка при ${isEditMode ? 'обновлении' : 'создании'} проекта:`, {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        errorCode: (error as any)?.code,
        errorName: error instanceof Error ? error.name : undefined,
        formData: values,
        ownerId: ownerId.value,
      })

      // Определяем конкретное сообщение об ошибке
      let errorMessage = isEditMode
        ? t('forms.project.validation.updateError')
        : t('forms.project.validation.createError')

      if (error instanceof Error) {
        const errorCode = (error as any)?.code
        const errorMsg = error.message.toLowerCase()

        // Firebase ошибки
        if (errorCode === 'permission-denied' || errorMsg.includes('permission')) {
          errorMessage = `Недостаточно прав для ${isEditMode ? 'обновления' : 'создания'} проекта. Проверьте авторизацию.`
        }
        else if (errorCode === 'unauthenticated' || errorMsg.includes('unauthenticated')) {
          errorMessage = 'Вы не авторизованы. Пожалуйста, обновите страницу.'
        }
        else if (errorCode === 'invalid-argument' || errorMsg.includes('invalid')) {
          errorMessage = 'Некорректные данные проекта. Проверьте заполнение формы.'
        }
        else if (errorMsg.includes('network') || errorMsg.includes('fetch')) {
          errorMessage = 'Ошибка сети. Проверьте подключение к интернету.'
        }
        else {
          // Показываем оригинальное сообщение об ошибке, если оно информативное
          errorMessage = error.message || errorMessage
        }
      }

      showError(errorMessage)
    }
  })()
}

function handleClose() {
  form.resetForm()
  emit('update:visible', false)
  emit('close')
}

const dialogTitle = computed(() => {
  return props.mode === 'edit' ? t('forms.project.editTitle') : t('forms.project.title')
})

const submitButtonLabel = computed(() => {
  return props.mode === 'edit' ? t('forms.project.saveButton') : t('forms.project.createButton')
})

const isSubmitting = computed(() => isCreating.value || isUpdating.value)

// Список технологий с категориями для дропдауна
const techStackGroups = computed(() => getTechStackGroups())

// Константы для максимальной длины
const TITLE_MAX_LENGTH = 50
const DESCRIPTION_MAX_LENGTH = 1000

// Computed для подсчета символов
const titleLength = computed(() => title.value?.length || 0)
const descriptionLength = computed(() => description.value?.length || 0)
</script>

<template>
  <Dialog
    :visible="visible"
    :header="dialogTitle"
    :style="{ width: '90vw', maxWidth: '600px' }"
    :modal="true"
    :closable="true"
    :pt="{
      root: {
        style: 'background: var(--bg-filled); backdrop-filter: blur(var(--glass-blur-strong)); -webkit-backdrop-filter: blur(var(--glass-blur-strong)); border: var(--border-width-thin) solid var(--glass-border); box-shadow: var(--glass-shadow-hover);',
      },
      header: {
        style: 'background: transparent; border-bottom: var(--border-width-thin) solid var(--border-tertiary);',
      },
      title: {
        style: 'color: var(--text-primary);',
      },
      closeButton: {
        style: 'color: var(--text-primary); background: transparent; border: none; display: flex; align-items: center; justify-content: center;',
      },
      content: {
        style: 'background: transparent; color: var(--text-primary);',
      },
      mask: {
        style: 'background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px);',
      },
    }"
    @update:visible="handleClose"
  >
    <div v-if="isLoadingProject" class="q-profile-project-dialog__loading">
      <p>{{ $t('common.loading') }}</p>
    </div>
    <form v-else class="q-profile-project-dialog" @submit.prevent="handleSubmit">
      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ $t('forms.project.nameLabel') }}
        </label>
        <InputText
          :model-value="title"
          :placeholder="$t('forms.project.namePlaceholder')"
          :maxlength="TITLE_MAX_LENGTH"
          class="q-profile-project-dialog__input"
          :class="{ 'p-invalid': titleError }"
          @update:model-value="handleTitleChange"
        />
        <div class="q-profile-project-dialog__counter-wrapper">
          <small v-if="titleError" class="q-profile-project-dialog__error">
            {{ titleError }}
          </small>
          <small class="q-profile-project-dialog__counter" :class="{ 'q-profile-project-dialog__counter--warning': titleLength >= TITLE_MAX_LENGTH }">
            {{ titleLength }} / {{ TITLE_MAX_LENGTH }}
          </small>
        </div>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ $t('forms.project.descriptionLabel') }}
        </label>
        <Textarea
          :model-value="description"
          :placeholder="$t('forms.project.descriptionPlaceholder')"
          :rows="5"
          :maxlength="DESCRIPTION_MAX_LENGTH"
          class="q-profile-project-dialog__textarea"
          :class="{ 'p-invalid': descriptionError }"
          @update:model-value="handleDescriptionChange"
        />
        <div class="q-profile-project-dialog__counter-wrapper">
          <small v-if="descriptionError" class="q-profile-project-dialog__error">
            {{ descriptionError }}
          </small>
          <small class="q-profile-project-dialog__counter" :class="{ 'q-profile-project-dialog__counter--warning': descriptionLength >= DESCRIPTION_MAX_LENGTH }">
            {{ descriptionLength }} / {{ DESCRIPTION_MAX_LENGTH }}
          </small>
        </div>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ $t('forms.project.languageLabel') }}
        </label>
        <Select
          v-model="languageModel"
          filter
          :options="techStackGroups"
          option-label="label"
          option-value="value"
          option-group-label="label"
          option-group-children="items"
          :placeholder="$t('forms.project.languagePlaceholder')"
          append-to="body"
          class="q-profile-project-dialog__dropdown"
          :class="{ 'p-invalid': languageError }"
        />
        <small v-if="languageError" class="q-profile-project-dialog__error">
          {{ languageError }}
        </small>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ $t('forms.project.demoUrlLabel') }}
        </label>
        <InputText
          :model-value="demoUrl"
          placeholder="https://example.com"
          class="q-profile-project-dialog__input"
          :class="{ 'p-invalid': demoUrlError }"
          @update:model-value="handleDemoUrlChange"
        />
        <small v-if="demoUrlError" class="q-profile-project-dialog__error">
          {{ demoUrlError }}
        </small>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ $t('forms.project.repoUrlLabel') }}
        </label>
        <InputText
          :model-value="repoUrl"
          placeholder="https://github.com/user/repo"
          class="q-profile-project-dialog__input"
          :class="{ 'p-invalid': repoUrlError }"
          @update:model-value="handleRepoUrlChange"
        />
        <small v-if="repoUrlError" class="q-profile-project-dialog__error">
          {{ repoUrlError }}
        </small>
      </div>

      <div class="q-profile-project-dialog__field">
        <div class="q-profile-project-dialog__toggle-wrapper">
          <label for="comments_disabled" class="q-profile-project-dialog__toggle-label">
            {{ $t('forms.project.commentsDisabledLabel') }}
          </label>
          <ToggleSwitch
            v-model="commentsDisabled"
            input-id="comments_disabled"
            class="q-profile-project-dialog__toggle"
          />
        </div>
      </div>

      <div class="q-profile-project-dialog__actions">
        <Button
          type="button"
          :label="$t('common.cancel')"
          severity="secondary"
          @click="handleClose"
        />
        <Button
          type="submit"
          :label="submitButtonLabel"
          :loading="isSubmitting"
        />
      </div>
    </form>
  </Dialog>
</template>

<style lang="sass" scoped>
@use './QProfileProjectDialog'
</style>

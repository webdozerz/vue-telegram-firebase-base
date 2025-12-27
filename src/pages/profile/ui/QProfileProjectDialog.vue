<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { toTypedSchema } from '@vee-validate/yup'
import { getAuth } from 'firebase/auth'
import Select from 'primevue/select'
import { useField, useForm } from 'vee-validate'

import { Projects } from '@/api/services'
import useI18n from '@/shared/composables/useI18n'
import { useProjects } from '@/shared/composables/useProjects'
import { programmingLanguages } from '@/shared/constants/programmingLanguages'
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
    tags: [] as string[],
    demo_url: '',
    repo_url: '',
  },
})

// Интеграция полей с vee-validate через useField
const { value: title, handleChange: handleTitleChange, errorMessage: titleError } = useField<string>('title')
const { value: description, handleChange: handleDescriptionChange, errorMessage: descriptionError } = useField<string>('description')
const { value: language, handleChange: handleLanguageChange, errorMessage: languageError } = useField<string>('language')
const { value: demoUrl, handleChange: handleDemoUrlChange, errorMessage: demoUrlError } = useField<string | null>('demo_url')
const { value: repoUrl, handleChange: handleRepoUrlChange, errorMessage: repoUrlError } = useField<string | null>('repo_url')

// Computed для Select с поддержкой v-model и vee-validate
const languageModel = computed({
  get: () => language.value,
  set: value => handleLanguageChange(value),
})

const newTag = ref('')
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
          tags: project.tags || [],
          demo_url: project.demo_url || '',
          repo_url: project.repo_url || '',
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

function addTag() {
  if (newTag.value.trim() && form.values.tags && !form.values.tags.includes(newTag.value.trim())) {
    form.setFieldValue('tags', [...form.values.tags, newTag.value.trim()])
    newTag.value = ''
  }
}

function removeTag(index: number) {
  if (form.values.tags) {
    const newTags = form.values.tags.filter((_, i) => i !== index)
    form.setFieldValue('tags', newTags)
  }
}

function handleSubmit() {
  form.handleSubmit(async (values) => {
    const isEditMode = props.mode === 'edit' && props.projectId

    console.log(`[Project] 🚀 Начало ${isEditMode ? 'обновления' : 'создания'} проекта...`)
    console.log('[Project] 📋 Данные формы:', {
      title: values.title,
      description: values.description,
      language: values.language,
      tags: values.tags,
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
          tags: (values.tags || []).filter((tag): tag is string => Boolean(tag)),
          demo_url: values.demo_url || null,
          repo_url: values.repo_url || null,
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
        const projectData = {
          title: values.title,
          description: values.description,
          language: values.language,
          tags: (values.tags || []).filter((tag): tag is string => Boolean(tag)),
          demo_url: values.demo_url || null,
          repo_url: values.repo_url || null,
          owner_id: ownerId.value,
        }

        console.log('[Project] 📤 Отправка данных проекта в Firestore:', projectData)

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

// Список языков программирования для дропдауна
const languageOptions = computed(() => {
  return programmingLanguages.map((lang: string) => ({
    label: lang,
    value: lang,
  }))
})
</script>

<template>
  <Dialog
    :visible="visible"
    :header="dialogTitle"
    :style="{ width: '90vw', maxWidth: '600px' }"
    :modal="true"
    :closable="true"
    @update:visible="handleClose"
  >
    <div v-if="isLoadingProject" class="q-profile-project-dialog__loading">
      <p>{{ t('common.loading') }}</p>
    </div>
    <form v-else class="q-profile-project-dialog" @submit.prevent="handleSubmit">
      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ t('forms.project.nameLabel') }}
        </label>
        <InputText
          :model-value="title"
          :placeholder="t('forms.project.namePlaceholder')"
          class="q-profile-project-dialog__input"
          :class="{ 'p-invalid': titleError }"
          @update:model-value="handleTitleChange"
        />
        <small v-if="titleError" class="q-profile-project-dialog__error">
          {{ titleError }}
        </small>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ t('forms.project.descriptionLabel') }}
        </label>
        <Textarea
          :model-value="description"
          :placeholder="t('forms.project.descriptionPlaceholder')"
          :rows="5"
          class="q-profile-project-dialog__textarea"
          :class="{ 'p-invalid': descriptionError }"
          @update:model-value="handleDescriptionChange"
        />
        <small v-if="descriptionError" class="q-profile-project-dialog__error">
          {{ descriptionError }}
        </small>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ t('forms.project.languageLabel') }}
        </label>
        <Select
          v-model="languageModel"
          filter
          :options="languageOptions"
          option-label="label"
          option-value="value"
          :placeholder="t('forms.project.languagePlaceholder')"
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
          {{ t('forms.project.tagsLabel') }}
        </label>
        <InputGroup class="q-profile-project-dialog__tags-input">
          <InputText
            v-model="newTag"
            :placeholder="t('forms.project.tagPlaceholder')"
            class="q-profile-project-dialog__input"
            @keydown.enter.prevent="addTag"
          />
          <InputGroupAddon>
            <Button
              type="button"
              :label="t('forms.project.addTag')"
              icon="pi pi-plus"
              @click="addTag"
            />
          </InputGroupAddon>
        </InputGroup>
        <div v-if="form.values.tags && form.values.tags.length > 0" class="q-profile-project-dialog__tags">
          <Chip
            v-for="(tag, index) in form.values.tags"
            :key="index"
            :label="tag || ''"
            removable
            class="q-profile-project-dialog__tag"
          >
            <template #removeicon>
              <i
                class="pi pi-times q-profile-project-dialog__tag-remove"
                @click="removeTag(index)"
              />
            </template>
          </Chip>
        </div>
      </div>

      <div class="q-profile-project-dialog__field">
        <label class="q-profile-project-dialog__label">
          {{ t('forms.project.demoUrlLabel') }}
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
          {{ t('forms.project.repoUrlLabel') }}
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

      <div class="q-profile-project-dialog__actions">
        <Button
          type="button"
          :label="t('common.cancel')"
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

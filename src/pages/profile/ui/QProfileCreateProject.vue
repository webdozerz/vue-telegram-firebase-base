<script setup lang="ts">
import { computed, ref } from 'vue'
import { toTypedSchema } from '@vee-validate/yup'
import { getAuth } from 'firebase/auth'
import { useField, useForm } from 'vee-validate'

import useI18n from '@/shared/composables/useI18n'
import { useProjects } from '@/shared/composables/useProjects'
import { showError } from '@/shared/utils/toast-helper/toastHelper'
import { createProjectSchema } from '@/validations/schemas/project'

interface Props {
  visible: boolean
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'close'): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

const { t } = useI18n()
const auth = getAuth()

// Используем Firebase Auth UID вместо Telegram ID
const ownerId = computed(() => auth.currentUser?.uid)

const { createProjectAsync, isCreating } = useProjects()

const schema = toTypedSchema(createProjectSchema())

const form = useForm({
  validationSchema: schema,
  initialValues: {
    title: '',
    description: '',
    tags: [] as string[],
    demo_url: '',
    repo_url: '',
  },
})

// Интеграция полей с vee-validate через useField
const { value: title, handleChange: handleTitleChange, errorMessage: titleError } = useField<string>('title')
const { value: description, handleChange: handleDescriptionChange, errorMessage: descriptionError } = useField<string>('description')
const { value: demoUrl, handleChange: handleDemoUrlChange, errorMessage: demoUrlError } = useField<string | null>('demo_url')
const { value: repoUrl, handleChange: handleRepoUrlChange, errorMessage: repoUrlError } = useField<string | null>('repo_url')

const newTag = ref('')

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
    console.log('[Project] 🚀 Начало создания проекта...')
    console.log('[Project] 📋 Данные формы:', {
      title: values.title,
      description: values.description,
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

    const projectData = {
      title: values.title,
      description: values.description,
      tags: (values.tags || []).filter((tag): tag is string => Boolean(tag)),
      demo_url: values.demo_url || null,
      repo_url: values.repo_url || null,
      owner_id: ownerId.value,
    }

    console.log('[Project] 📤 Отправка данных проекта в Firestore:', projectData)

    try {
      const createdProject = await createProjectAsync(projectData)
      console.log('[Project] ✅ Проект успешно создан:', {
        id: createdProject.id,
        title: createdProject.title,
      })
      form.resetForm()
      emit('update:visible', false)
      emit('close')
    }
    catch (error) {
      console.error('[Project] ❌ Ошибка при создании проекта:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        errorCode: (error as any)?.code,
        errorName: error instanceof Error ? error.name : undefined,
        formData: values,
        ownerId: ownerId.value,
        projectData,
      })

      // Определяем конкретное сообщение об ошибке
      let errorMessage = t('forms.project.validation.createError')

      if (error instanceof Error) {
        const errorCode = (error as any)?.code
        const errorMsg = error.message.toLowerCase()

        // Firebase ошибки
        if (errorCode === 'permission-denied' || errorMsg.includes('permission')) {
          errorMessage = 'Недостаточно прав для создания проекта. Проверьте авторизацию.'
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
</script>

<template>
  <Dialog
    :visible="visible"
    :header="t('forms.project.title')"
    :style="{ width: '90vw', maxWidth: '600px' }"
    :modal="true"
    :closable="true"
    @update:visible="handleClose"
  >
    <form class="q-profile-create-project" @submit.prevent="handleSubmit">
      <div class="q-profile-create-project__field">
        <label class="q-profile-create-project__label">
          {{ t('forms.project.nameLabel') }}
        </label>
        <InputText
          :model-value="title"
          :placeholder="t('forms.project.namePlaceholder')"
          class="q-profile-create-project__input"
          :class="{ 'p-invalid': titleError }"
          @update:model-value="handleTitleChange"
        />
        <small v-if="titleError" class="q-profile-create-project__error">
          {{ titleError }}
        </small>
      </div>

      <div class="q-profile-create-project__field">
        <label class="q-profile-create-project__label">
          {{ t('forms.project.descriptionLabel') }}
        </label>
        <Textarea
          :model-value="description"
          :placeholder="t('forms.project.descriptionPlaceholder')"
          :rows="5"
          class="q-profile-create-project__textarea"
          :class="{ 'p-invalid': descriptionError }"
          @update:model-value="handleDescriptionChange"
        />
        <small v-if="descriptionError" class="q-profile-create-project__error">
          {{ descriptionError }}
        </small>
      </div>

      <div class="q-profile-create-project__field">
        <label class="q-profile-create-project__label">
          {{ t('forms.project.tagsLabel') }}
        </label>
        <InputGroup class="q-profile-create-project__tags-input">
          <InputText
            v-model="newTag"
            :placeholder="t('forms.project.tagPlaceholder')"
            class="q-profile-create-project__input"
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
        <div v-if="form.values.tags && form.values.tags.length > 0" class="q-profile-create-project__tags">
          <Chip
            v-for="(tag, index) in form.values.tags"
            :key="index"
            :label="tag || ''"
            removable
            class="q-profile-create-project__tag"
          >
            <template #removeicon>
              <i
                class="pi pi-times q-profile-create-project__tag-remove"
                @click="removeTag(index)"
              />
            </template>
          </Chip>
        </div>
      </div>

      <div class="q-profile-create-project__field">
        <label class="q-profile-create-project__label">
          {{ t('forms.project.demoUrlLabel') }}
        </label>
        <InputText
          :model-value="demoUrl"
          placeholder="https://example.com"
          class="q-profile-create-project__input"
          :class="{ 'p-invalid': demoUrlError }"
          @update:model-value="handleDemoUrlChange"
        />
        <small v-if="demoUrlError" class="q-profile-create-project__error">
          {{ demoUrlError }}
        </small>
      </div>

      <div class="q-profile-create-project__field">
        <label class="q-profile-create-project__label">
          {{ t('forms.project.repoUrlLabel') }}
        </label>
        <InputText
          :model-value="repoUrl"
          placeholder="https://github.com/user/repo"
          class="q-profile-create-project__input"
          :class="{ 'p-invalid': repoUrlError }"
          @update:model-value="handleRepoUrlChange"
        />
        <small v-if="repoUrlError" class="q-profile-create-project__error">
          {{ repoUrlError }}
        </small>
      </div>

      <div class="q-profile-create-project__actions">
        <Button
          type="button"
          :label="t('common.cancel')"
          severity="secondary"
          @click="handleClose"
        />
        <Button
          type="submit"
          :label="t('forms.project.createButton')"
          :loading="isCreating"
        />
      </div>
    </form>
  </Dialog>
</template>

<style lang="sass" scoped>
@use './QProfileCreateProject'
</style>

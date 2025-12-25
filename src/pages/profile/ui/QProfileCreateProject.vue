<script setup lang="ts">
import { computed, ref } from 'vue'
import { toTypedSchema } from '@vee-validate/yup'
import { useField, useForm } from 'vee-validate'

import useI18n from '@/shared/composables/useI18n'
import { useProjects } from '@/shared/composables/useProjects'
import { showError } from '@/shared/utils/toast-helper/toastHelper'
import { useAuthStore } from '@/stores/modules/auth'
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

const authStore = useAuthStore()
const { t } = useI18n()

const user = computed(() => authStore.telegramUser)
const ownerId = computed(() => user.value?.id ? Number(user.value.id) : undefined)

const { createProjectAsync, isCreating } = useProjects(ownerId)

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
    if (!ownerId.value) {
      showError(t('forms.project.validation.createError'))
      return
    }

    try {
      await createProjectAsync({
        title: values.title,
        description: values.description,
        tags: (values.tags || []).filter((tag): tag is string => Boolean(tag)),
        demo_url: values.demo_url || null,
        repo_url: values.repo_url || null,
        owner_id: ownerId.value,
      })
      form.resetForm()
      emit('update:visible', false)
      emit('close')
    }
    catch (error) {
      console.error('Error creating project:', {
        error,
        errorMessage: error instanceof Error ? error.message : String(error),
        errorStack: error instanceof Error ? error.stack : undefined,
        formData: values,
        ownerId: ownerId.value,
      })
      showError(t('forms.project.validation.createError'))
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

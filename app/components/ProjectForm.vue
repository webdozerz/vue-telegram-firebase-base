<script setup lang="ts">
import type { ProjectWithAuthor } from '../types/firestore.types'

interface Props {
  onSuccess?: (project: ProjectWithAuthor) => void
}

const props = defineProps<Props>()

const isOpen = defineModel<boolean>('open', { default: false })
const isLoading = ref(false)
const error = ref<string | null>(null)

const form = ref({
  title: '',
  description: '',
  tags: [] as string[],
  demoUrl: '',
  repoUrl: ''
})

const tagInput = ref('')

const addTag = () => {
  const tag = tagInput.value.trim()
  if (tag && !form.value.tags.includes(tag)) {
    form.value.tags.push(tag)
    tagInput.value = ''
  }
}

const removeTag = (index: number) => {
  form.value.tags.splice(index, 1)
}

const resetForm = () => {
  form.value = {
    title: '',
    description: '',
    tags: [],
    demoUrl: '',
    repoUrl: ''
  }
  tagInput.value = ''
  error.value = null
}

const validate = () => {
  if (!form.value.title || form.value.title.length < 3) {
    error.value = 'Название должно содержать минимум 3 символа'
    return false
  }

  if (!form.value.description || form.value.description.length < 10) {
    error.value = 'Описание должно содержать минимум 10 символов'
    return false
  }

  return true
}

const submit = async () => {
  if (!validate()) {
    return
  }

  isLoading.value = true
  error.value = null

  try {
    const response = await $fetch<{ project: ProjectWithAuthor }>('/api/projects', {
      method: 'POST',
      body: {
        title: form.value.title,
        description: form.value.description,
        tags: form.value.tags,
        demo_url: form.value.demoUrl || null,
        repo_url: form.value.repoUrl || null
      }
    })

    resetForm()
    isOpen.value = false

    if (props.onSuccess) {
      props.onSuccess(response.project)
    }

    // Показываем уведомление об успехе
    // Можно использовать toast или другой компонент уведомлений
  } catch (err: unknown) {
    const errorObj = err as { data?: { message: string }, message: string }
    error.value = errorObj.data?.message || errorObj.message || 'Ошибка при создании проекта'
    console.error('Ошибка создания проекта:', err)
  } finally {
    isLoading.value = false
  }
}

watch(isOpen, (newValue) => {
  if (newValue) {
    resetForm()
  }
})
</script>

<template>
  <UModal
    v-model="isOpen"
    :ui="{ wrapper: 'sm:max-w-2xl' }"
  >
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
            Создать новый проект
          </h3>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            @click="isOpen = false"
          />
        </div>
      </template>

      <div class="space-y-4">
        <UAlert
          v-if="error"
          color="error"
          variant="soft"
          :title="error"
        />

        <UFormGroup
          label="Название проекта"
          required
        >
          <UInput
            v-model="form.title"
            placeholder="Введите название проекта"
            :disabled="isLoading"
          />
        </UFormGroup>

        <UFormGroup
          label="Описание"
          required
        >
          <UTextarea
            v-model="form.description"
            placeholder="Опишите ваш проект..."
            :rows="5"
            :disabled="isLoading"
          />
        </UFormGroup>

        <UFormGroup label="Теги">
          <div class="space-y-2">
            <div class="flex gap-2">
              <UInput
                v-model="tagInput"
                placeholder="Добавить тег"
                :disabled="isLoading"
                @keyup.enter="addTag"
              />
              <UButton
                :disabled="isLoading"
                @click="addTag"
              >
                Добавить
              </UButton>
            </div>
            <div
              v-if="form.tags.length > 0"
              class="flex flex-wrap gap-2"
            >
              <UBadge
                v-for="(tag, index) in form.tags"
                :key="index"
                color="primary"
                variant="subtle"
                class="cursor-pointer"
                @click="removeTag(index)"
              >
                {{ tag }}
                <UIcon
                  name="i-lucide-x"
                  class="w-3 h-3 ml-1"
                />
              </UBadge>
            </div>
          </div>
        </UFormGroup>

        <UFormGroup label="URL демо (опционально)">
          <UInput
            v-model="form.demoUrl"
            type="url"
            placeholder="https://example.com"
            icon="i-lucide-external-link"
            :disabled="isLoading"
          />
        </UFormGroup>

        <UFormGroup label="URL репозитория (опционально)">
          <UInput
            v-model="form.repoUrl"
            type="url"
            placeholder="https://github.com/user/repo"
            icon="i-lucide-github"
            :disabled="isLoading"
          />
        </UFormGroup>
      </div>

      <template #footer>
        <div class="flex justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            :disabled="isLoading"
            @click="isOpen = false"
          >
            Отмена
          </UButton>
          <UButton
            color="primary"
            :loading="isLoading"
            @click="submit"
          >
            Создать проект
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

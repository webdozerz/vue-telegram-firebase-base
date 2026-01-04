<script setup lang="ts">
import { computed, ref } from 'vue'
import { getAuth } from 'firebase/auth'

import { useCreateComment, useUpdateComment } from '@/shared/composables/useComments'

interface Props {
  projectId: string
  parentId?: string | null
  initialContent?: string
  commentId?: string | undefined
  onSuccess?: (() => void) | undefined
  onCancel?: (() => void) | undefined
}

const props = withDefaults(defineProps<Props>(), {
  parentId: null,
  initialContent: '',
  commentId: undefined,
  onSuccess: undefined,
  onCancel: undefined,
})

const emit = defineEmits<{
  success: []
  cancel: []
}>()

const auth = getAuth()

const content = ref(props.initialContent)
const isEditMode = computed(() => !!props.commentId)

const { createCommentAsync, isPending: isCreating } = useCreateComment()
const { updateCommentAsync, isPending: isUpdating } = useUpdateComment()

const isPending = computed(() => isCreating.value || isUpdating.value)

const handleSubmit = async () => {
  if (!content.value.trim() || content.value.trim().length < 2) {
    return
  }

  if (content.value.trim().length > 1000) {
    return
  }

  try {
    if (isEditMode.value && props.commentId) {
      await updateCommentAsync({
        projectId: props.projectId,
        commentId: props.commentId,
        content: content.value,
      })
    }
    else {
      await createCommentAsync({
        projectId: props.projectId,
        content: content.value,
        parentId: props.parentId,
      })
    }

    content.value = ''
    emit('success')
    props.onSuccess?.()
  }
  catch {
    // Ошибка уже обработана в composable
  }
}

const handleCancel = () => {
  content.value = props.initialContent
  emit('cancel')
  props.onCancel?.()
}

const isAuthenticated = computed(() => !!auth.currentUser)
</script>

<template>
  <div class="q-comment-form">
    <div v-if="!isAuthenticated" class="q-comment-form__auth-required">
      <p>{{ $t('project.comments.authRequired') }}</p>
    </div>
    <div v-else class="q-comment-form__content">
      <Textarea
        v-model="content"
        :placeholder="$t('project.comments.placeholder')"
        :rows="3"
        :disabled="isPending"
        class="q-comment-form__textarea"
        :class="{ 'q-comment-form__textarea--error': content.length > 1000 }"
      />
      <div class="q-comment-form__footer">
        <div class="q-comment-form__char-count">
          <span :class="{ 'q-comment-form__char-count--error': content.length > 1000 }">
            {{ content.length }}/1000
          </span>
        </div>
        <div class="q-comment-form__actions">
          <Button
            v-if="isEditMode"
            :label="$t('common.cancel')"
            text
            :disabled="isPending"
            @click="handleCancel"
          />
          <Button
            :label="isEditMode ? $t('common.save') : $t('project.comments.submit')"
            :loading="isPending"
            :disabled="!content.trim() || content.trim().length < 2 || content.trim().length > 1000"
            @click="handleSubmit"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QCommentForm'
</style>

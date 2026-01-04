<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { getAuth } from 'firebase/auth'

import { useProjectComments } from '@/shared/composables/useComments'

import QCommentForm from './QCommentForm.vue'
import QCommentItem from './QCommentItem.vue'

interface Props {
  projectId: string
}

const props = defineProps<Props>()

const auth = getAuth()

const isExpanded = ref(false)
const showForm = ref(false)

const {
  comments,
  isLoading,
  error,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
} = useProjectComments(computed(() => props.projectId))

// Логирование состояния загрузки комментариев
watch([isLoading, error, comments], ([loading, err, commentsList]) => {
  console.log('[QProjectComments] 📊 Состояние комментариев:', {
    projectId: props.projectId,
    isLoading: loading,
    hasError: !!err,
    errorMessage: err?.message,
    commentsCount: commentsList.length,
  })
}, { immediate: true })

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const handleFormSuccess = () => {
  showForm.value = false
}

const isAuthenticated = computed(() => !!auth.currentUser)
</script>

<template>
  <div class="q-project-comments">
    <div class="q-project-comments__header" @click="toggleExpanded">
      <h2 class="q-project-comments__title">
        {{ $t('project.comments.title') }}
        <span v-if="comments.length > 0" class="q-project-comments__count">
          ({{ comments.length }})
        </span>
      </h2>
      <Button
        :icon="isExpanded ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
        text
        rounded
        @click.stop="toggleExpanded"
      />
    </div>

    <div v-if="isExpanded" class="q-project-comments__content">
      <QCommentForm
        v-if="showForm"
        :project-id="projectId"
        @success="handleFormSuccess"
      />

      <div v-if="!showForm && comments.length > 0" class="q-project-comments__add-button">
        <Button
          :label="$t('project.comments.addComment')"
          icon="pi pi-plus"
          outlined
          @click="showForm = true"
        />
      </div>

      <div v-if="isLoading && comments.length === 0" class="q-project-comments__loading">
        <p>{{ $t('common.loading') }}</p>
      </div>

      <div v-else-if="error" class="q-project-comments__error">
        <p>{{ $t('project.comments.loadError') }}</p>
      </div>

      <div v-else-if="comments.length === 0 && !showForm" class="q-project-comments__empty">
        <p>{{ $t('project.comments.noComments') }}</p>
        <Button
          v-if="isAuthenticated"
          :label="$t('project.comments.addComment')"
          icon="pi pi-plus"
          outlined
          @click="showForm = true"
        />
      </div>

      <div v-else class="q-project-comments__list">
        <TransitionGroup name="comment-list" tag="div" class="q-project-comments__list-wrapper">
          <QCommentItem
            v-for="comment in comments"
            :key="comment.id"
            :comment="comment"
            :project-id="projectId"
          />
        </TransitionGroup>
      </div>

      <div v-if="hasNextPage" class="q-project-comments__load-more">
        <Button
          :label="$t('project.comments.loadMore')"
          :loading="isFetchingNextPage"
          outlined
          @click="() => fetchNextPage()"
        />
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjectComments'
</style>

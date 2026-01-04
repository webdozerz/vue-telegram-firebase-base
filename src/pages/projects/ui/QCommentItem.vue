<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import { getAuth } from 'firebase/auth'
import { useConfirm } from 'primevue/useconfirm'

import type { IComment } from '@/api/services/projects/types'
import { useCommentReplies, useDeleteComment } from '@/shared/composables/useComments'

import QCommentForm from './QCommentForm.vue'

interface Props {
  comment: IComment
  projectId: string
  level?: number
}

const props = withDefaults(defineProps<Props>(), {
  level: 0,
})

const { t, d } = useI18n()
const router = useRouter()
const confirm = useConfirm()
const auth = getAuth()

const isExpanded = ref(false)
const isReplying = ref(false)
const isEditing = ref(false)

const { replies, isLoading: isLoadingReplies } = useCommentReplies(
  computed(() => props.projectId),
  computed(() => props.comment.id),
)

const { deleteComment, isPending: isDeleting } = useDeleteComment()

const isOwner = computed(() => {
  return auth.currentUser?.uid === props.comment.user_id
})

const canDelete = computed(() => {
  return isOwner.value || false // Владелец проекта может удалять через Security Rules
})

const formattedDate = computed(() => {
  if (!props.comment.created_at)
    return ''
  let date: Date
  const createdAt = props.comment.created_at
  if (createdAt instanceof Date) {
    date = createdAt
  }
  else if (typeof createdAt === 'string' || typeof createdAt === 'number') {
    date = new Date(createdAt)
  }
  else if (createdAt && typeof createdAt === 'object' && 'toDate' in createdAt) {
    date = (createdAt as any).toDate()
  }
  else {
    date = new Date()
  }
  return d(date, 'datetime')
})

const isEdited = computed(() => {
  if (!props.comment.created_at || !props.comment.updated_at)
    return false

  let createdDate: Date
  const createdAt = props.comment.created_at
  if (createdAt instanceof Date) {
    createdDate = createdAt
  }
  else if (typeof createdAt === 'string' || typeof createdAt === 'number') {
    createdDate = new Date(createdAt)
  }
  else if (createdAt && typeof createdAt === 'object' && 'toDate' in createdAt) {
    createdDate = (createdAt as any).toDate()
  }
  else {
    return false
  }

  let updatedDate: Date
  const updatedAt = props.comment.updated_at
  if (updatedAt instanceof Date) {
    updatedDate = updatedAt
  }
  else if (typeof updatedAt === 'string' || typeof updatedAt === 'number') {
    updatedDate = new Date(updatedAt)
  }
  else if (updatedAt && typeof updatedAt === 'object' && 'toDate' in updatedAt) {
    updatedDate = (updatedAt as any).toDate()
  }
  else {
    return false
  }

  return updatedDate.getTime() - createdDate.getTime() > 1000 // Разница больше 1 секунды
})

const toggleReplies = () => {
  isExpanded.value = !isExpanded.value
}

const handleReply = () => {
  isReplying.value = true
  isExpanded.value = true
}

const handleEdit = () => {
  isEditing.value = true
}

const handleDelete = () => {
  confirm.require({
    message: t('project.comments.deleteConfirm'),
    header: t('project.comments.delete'),
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: t('common.yes'),
    rejectLabel: t('common.no'),
    accept: () => {
      deleteComment({
        projectId: props.projectId,
        commentId: props.comment.id,
      })
    },
  })
}

const handleFormSuccess = () => {
  isReplying.value = false
  isEditing.value = false
}

const handleFormCancel = () => {
  isReplying.value = false
  isEditing.value = false
}

const goToUser = (userId: string) => {
  router.push(`/users/${userId}`)
}
</script>

<template>
  <div class="q-comment-item" :class="{ 'q-comment-item--nested': level > 0, [`q-comment-item--level-${level}`]: level > 0 }">
    <Card class="q-comment-item__card">
      <template #content>
        <div class="q-comment-item__content">
          <div class="q-comment-item__header">
            <div
              class="q-comment-item__user"
              @click="goToUser(comment.user_id)"
            >
              <Avatar
                v-if="comment.user_avatar_url"
                :image="comment.user_avatar_url"
                :alt="comment.user_display_name"
                shape="circle"
                size="normal"
                class="q-comment-item__avatar"
              />
              <Avatar
                v-else
                :label="(comment.user_display_name || comment.user_username || 'U')[0]?.toUpperCase() || 'U'"
                shape="circle"
                size="normal"
                class="q-comment-item__avatar"
              />
              <div class="q-comment-item__user-info">
                <span class="q-comment-item__user-name">
                  {{ comment.user_display_name || comment.user_username || $t('common.unknownAuthor') }}
                </span>
                <span v-if="comment.user_username" class="q-comment-item__user-username">
                  @{{ comment.user_username }}
                </span>
              </div>
            </div>
            <div class="q-comment-item__meta">
              <span class="q-comment-item__date">{{ formattedDate }}</span>
              <Chip
                v-if="isEdited"
                :label="$t('project.comments.edited')"
                size="small"
                class="q-comment-item__edited-chip"
              />
            </div>
          </div>

          <div v-if="!isEditing" class="q-comment-item__text">
            {{ comment.content }}
          </div>

          <QCommentForm
            v-else
            :project-id="projectId"
            :comment-id="comment.id"
            :initial-content="comment.content"
            @success="handleFormSuccess"
            @cancel="handleFormCancel"
          />

          <div class="q-comment-item__actions">
            <Button
              v-if="!isReplying && !isEditing"
              icon="pi pi-reply"
              text
              rounded
              size="small"
              :disabled="!auth.currentUser"
              :title="$t('project.comments.reply')"
              :aria-label="$t('project.comments.reply')"
              class="q-comment-item__reply-button"
              @click="handleReply"
            />
            <Button
              v-if="isOwner && !isEditing"
              icon="pi pi-pencil"
              text
              rounded
              size="small"
              :title="$t('project.comments.edit')"
              :aria-label="$t('project.comments.edit')"
              @click="handleEdit"
            />
            <Button
              v-if="canDelete && !isEditing"
              icon="pi pi-trash"
              text
              rounded
              size="small"
              severity="danger"
              :loading="isDeleting"
              :title="$t('project.comments.delete')"
              :aria-label="$t('project.comments.delete')"
              @click="handleDelete"
            />
            <Button
              v-if="comment.replies_count > 0"
              :icon="isExpanded ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
              text
              rounded
              size="small"
              :title="isExpanded ? $t('project.comments.hideReplies') : $t('project.comments.showReplies', { count: comment.replies_count })"
              :aria-label="isExpanded ? $t('project.comments.hideReplies') : $t('project.comments.showReplies', { count: comment.replies_count })"
              @click="toggleReplies"
            />
          </div>

          <QCommentForm
            v-if="isReplying"
            :project-id="projectId"
            :parent-id="comment.id"
            @success="handleFormSuccess"
            @cancel="handleFormCancel"
          />
        </div>
      </template>
    </Card>

    <div v-if="isExpanded && comment.replies_count > 0" class="q-comment-item__replies">
      <div v-if="isLoadingReplies" class="q-comment-item__replies-loading">
        <span>{{ $t('common.loading') }}</span>
      </div>
      <QCommentItem
        v-for="reply in replies"
        :key="reply.id"
        :comment="reply"
        :project-id="projectId"
        :level="level + 1"
      />
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QCommentItem'
</style>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useProject } from '@/shared/composables/useProjects'
import { useProjectRating, useRateProject } from '@/shared/composables/useRatings'
import { useUser } from '@/shared/composables/useUsers'
import { ROUTE_PATH_DEFAULT, ROUTE_PATH_USERS } from '@/shared/constants'
import { UFavoriteButton, UShinyText } from '@/shared/ui'

const route = useRoute()
const router = useRouter()
const { d, t } = useI18n()

const projectId = computed(() => route.params.id as string)

const { project, isLoading: isProjectLoading, error: projectError } = useProject(projectId)

const ownerId = computed(() => project.value?.owner_id ?? undefined)

const { user: owner, isLoading: isOwnerLoading } = useUser(ownerId)

// Рейтинг проекта
const { canRate, isOwner, hasRated } = useProjectRating(projectId)
const { toggleRating, isPending: isRatingPending } = useRateProject()

const handleRatingClick = () => {
  if (!canRate.value && !hasRated.value) {
    return
  }
  toggleRating(projectId.value, hasRated.value)
}

const formattedDate = computed(() => {
  if (!project.value?.created_at)
    return ''
  let date: Date
  const createdAt = project.value.created_at
  if (createdAt instanceof Date) {
    date = createdAt
  }
  else if (typeof createdAt === 'string' || typeof createdAt === 'number') {
    date = new Date(createdAt)
  }
  else if (createdAt && typeof createdAt === 'object' && 'toDate' in createdAt) {
    // Firestore Timestamp
    date = (createdAt as any).toDate()
  }
  else {
    date = new Date()
  }
  return d(date, 'medium')
})

const goBack = () => {
  router.push(ROUTE_PATH_DEFAULT)
}

const goToUser = (userId: string) => {
  router.push(`${ROUTE_PATH_USERS}/${userId}`)
}

const isLoading = computed(() => isProjectLoading.value || isOwnerLoading.value)

// Функция для склонения слова "лайк"
const getLikesText = (count: number): string => {
  const lastDigit = count % 10
  const lastTwoDigits = count % 100

  // Исключения для 11-14
  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return t('project.detail.likesMany')
  }

  // 1, 21, 31, 41...
  if (lastDigit === 1) {
    return t('project.detail.likesOne')
  }

  // 2, 3, 4, 22, 23, 24...
  if (lastDigit >= 2 && lastDigit <= 4) {
    return t('project.detail.likesFew')
  }

  // 0, 5-9, 10, 15-20...
  return t('project.detail.likesMany')
}

const ratingCountText = computed(() => {
  if (!project.value?.score_count || project.value.score_count === 0) {
    return ''
  }
  return getLikesText(project.value.score_count)
})
</script>

<template>
  <div class="q-project-detail">
    <div class="q-project-detail__header">
      <Button
        icon="pi pi-arrow-left"
        :label="$t('project.detail.back')"
        text
        @click="goBack"
      />
    </div>

    <div v-if="isLoading" class="q-project-detail__loading">
      <p>{{ $t('project.detail.loading') }}</p>
    </div>

    <div v-else-if="projectError" class="q-project-detail__error">
      <p>{{ $t('project.detail.errorLoading') }}</p>
    </div>

    <div v-else-if="!project" class="q-project-detail__not-found">
      <p>{{ $t('project.detail.notFound') }}</p>
    </div>

    <div v-else class="q-project-detail__content">
      <div class="q-project-detail__main">
        <div class="q-project-detail__title-wrapper">
          <h1 class="q-project-detail__title">
            <UShinyText
              :text="project.title"
              :speed="3"
            />
          </h1>
          <UFavoriteButton
            :project-id="projectId"
            size="large"
          />
        </div>

        <div class="q-project-detail__badges">
          <div v-if="project.language" class="q-project-detail__language">
            <Tag
              :value="project.language"
              class="q-project-detail__language-badge"
            />
          </div>
        </div>

        <div class="q-project-detail__rating-section">
          <div class="q-project-detail__rating-display">
            <div class="q-project-detail__rating-value">
              <template v-if="project.score_count > 0">
                <span class="q-project-detail__rating-number">{{ project.score_count }}</span>
                <i class="pi pi-thumbs-up-fill q-project-detail__rating-icon" />
              </template>
              <template v-else>
                <span class="q-project-detail__rating-empty">
                  {{ $t('project.detail.noRatings') }}
                </span>
              </template>
            </div>
            <span v-if="project.score_count > 0" class="q-project-detail__rating-label">
              {{ ratingCountText }}
            </span>
          </div>

          <div class="q-project-detail__rating-action">
            <Button
              :icon="hasRated ? 'pi pi-thumbs-up-fill' : 'pi pi-thumbs-up'"
              :label="hasRated ? $t('project.detail.rated') : $t('project.detail.rate')"
              :disabled="isOwner || (!canRate && !hasRated) || isRatingPending"
              :loading="isRatingPending"
              :severity="hasRated ? 'warning' : 'secondary'"
              outlined
              rounded
              :aria-label="hasRated ? $t('project.detail.rated') : $t('project.detail.rate')"
              :title="isOwner ? $t('project.detail.cannotRateOwn') : (hasRated ? $t('project.detail.rated') : $t('project.detail.rate'))"
              class="q-project-detail__rating-button"
              :class="{ 'q-project-detail__rating-button--rated': hasRated }"
              @click="handleRatingClick"
            />
          </div>
        </div>

        <div class="q-project-detail__meta">
          <div v-if="formattedDate" class="q-project-detail__meta-item">
            <span class="q-project-detail__meta-label">
              {{ $t('project.detail.createdAt') }}:
            </span>
            <span class="q-project-detail__meta-value">
              {{ formattedDate }}
            </span>
          </div>
        </div>

        <div v-if="project.description" class="q-project-detail__description">
          <h2 class="q-project-detail__section-title">
            {{ $t('project.detail.description') }}
          </h2>
          <p class="q-project-detail__description-text">
            {{ project.description }}
          </p>
        </div>

        <div
          v-if="project.demo_url || project.repo_url"
          class="q-project-detail__links"
        >
          <h2 class="q-project-detail__section-title">
            {{ $t('project.detail.links') }}
          </h2>
          <div class="q-project-detail__links-list">
            <a
              v-if="project.demo_url"
              :href="project.demo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-project-detail__link"
            >
              <i class="pi pi-external-link" />
              {{ $t('project.demo') }}
            </a>
            <a
              v-if="project.repo_url"
              :href="project.repo_url"
              target="_blank"
              rel="noopener noreferrer"
              class="q-project-detail__link"
            >
              <i class="pi pi-github" />
              {{ $t('project.repository') }}
            </a>
          </div>
        </div>
      </div>

      <div v-if="!project.comments_disabled" class="q-project-detail__comments">
        <QProjectComments :project-id="projectId" />
      </div>

      <div v-if="owner" class="q-project-detail__owner">
        <h2 class="q-project-detail__section-title">
          {{ $t('project.detail.owner') }}
        </h2>
        <div
          class="q-project-detail__owner-card"
          @click="goToUser(owner.id)"
        >
          <div v-if="owner.avatar_url" class="q-project-detail__owner-avatar">
            <img
              :src="owner.avatar_url"
              :alt="owner.display_name || owner.username || ''"
              class="q-project-detail__owner-avatar-img"
            >
          </div>
          <div v-else class="q-project-detail__owner-avatar-placeholder">
            {{ (owner?.display_name || owner?.username || 'U')[0]?.toUpperCase() || 'U' }}
          </div>
          <div class="q-project-detail__owner-info">
            <h3 class="q-project-detail__owner-name">
              {{ owner.display_name || owner.username || $t('common.unknownAuthor') }}
            </h3>
            <p
              v-if="owner.username"
              class="q-project-detail__owner-username"
            >
              @{{ owner.username }}
            </p>
            <p
              v-if="owner.projects_count !== undefined"
              class="q-project-detail__owner-projects"
            >
              {{ $t('project.detail.ownerProjects') }}: {{ owner.projects_count }}
            </p>
            <p
              v-if="owner.bio"
              class="q-project-detail__owner-bio"
            >
              {{ owner.bio }}
            </p>
          </div>
        </div>
      </div>

      <div v-else-if="project.added_by_system && !project.owner_id" class="q-project-detail__system-info">
        <h2 class="q-project-detail__section-title">
          {{ $t('project.detail.addedBySystemTitle') }}
        </h2>
        <div class="q-project-detail__system-info-content">
          <p class="q-project-detail__system-info-text">
            {{ $t('project.detail.addedBySystemDescription') }}
          </p>
          <a
            href="https://t.me/web_dev_ill"
            target="_blank"
            rel="noopener noreferrer"
            class="q-project-detail__author-button"
          >
            <Button
              :label="$t('project.detail.iAmAuthor')"
              icon="pi pi-telegram"
              severity="info"
              outlined
              rounded
            />
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QProjectDetail'
</style>

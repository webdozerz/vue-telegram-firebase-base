<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'

import { useProjects } from '@/shared/composables/useProjects'
import { useUser } from '@/shared/composables/useUsers'
import { truncateText } from '@/shared/utils/text-truncator/textTruncator'

const route = useRoute()
const router = useRouter()
const { d } = useI18n()

const userId = computed(() => route.params.id as string)

const { user, isLoading: isUserLoading, error: userError } = useUser(userId)

const ownerId = computed(() => user.value?.telegram_id ?? undefined)

const { projects, isLoading: isProjectsLoading } = useProjects(ownerId)

const formattedDate = computed(() => {
  if (!user.value?.created_at)
    return ''
  let date: Date
  const createdAt = user.value.created_at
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
  router.push('/users')
}

const goToProject = (projectId: string) => {
  router.push(`/projects/${projectId}`)
}

const isLoading = computed(() => isUserLoading.value || isProjectsLoading.value)
</script>

<template>
  <div class="q-user-detail">
    <div class="q-user-detail__header">
      <Button
        icon="pi pi-arrow-left"
        :label="$t('user.detail.back')"
        text
        @click="goBack"
      />
    </div>

    <div v-if="isLoading" class="q-user-detail__loading">
      <p>{{ $t('user.detail.loading') }}</p>
    </div>

    <div v-else-if="userError" class="q-user-detail__error">
      <p>{{ $t('user.detail.errorLoading') }}</p>
    </div>

    <div v-else-if="!user" class="q-user-detail__not-found">
      <p>{{ $t('user.detail.notFound') }}</p>
    </div>

    <div v-else class="q-user-detail__content">
      <div class="q-user-detail__main">
        <div class="q-user-detail__profile">
          <div v-if="user.avatar_url" class="q-user-detail__avatar">
            <img
              :src="user.avatar_url"
              :alt="user.display_name || user.username || ''"
              class="q-user-detail__avatar-img"
            >
          </div>
          <div v-else class="q-user-detail__avatar-placeholder">
            {{ (user?.display_name || user?.username || 'U')[0]?.toUpperCase() || 'U' }}
          </div>

          <div class="q-user-detail__info">
            <h1 class="q-user-detail__name">
              {{ user.display_name || user.username || $t('common.unknownAuthor') }}
            </h1>
            <p
              v-if="user.username"
              class="q-user-detail__username"
            >
              @{{ user.username }}
            </p>
            <p
              v-if="formattedDate"
              class="q-user-detail__member-since"
            >
              {{ $t('user.detail.memberSince') }} {{ formattedDate }}
            </p>
          </div>
        </div>

        <div v-if="user.bio" class="q-user-detail__bio">
          <h2 class="q-user-detail__section-title">
            {{ $t('user.detail.about') }}
          </h2>
          <p class="q-user-detail__bio-text">
            {{ user.bio }}
          </p>
        </div>

        <div v-if="user.tech_stack && user.tech_stack.length > 0" class="q-user-detail__tech">
          <h2 class="q-user-detail__section-title">
            {{ $t('user.detail.techStack') }}
          </h2>
          <div class="q-user-detail__tech-list">
            <Tag
              v-for="(tech, index) in user.tech_stack"
              :key="index"
              :value="tech"
              class="q-user-detail__tech-tag"
            />
          </div>
        </div>

        <div class="q-user-detail__meta">
          <div class="q-user-detail__meta-item">
            <span class="q-user-detail__meta-label">
              {{ $t('user.projectsCount') }}:
            </span>
            <span class="q-user-detail__meta-value">
              {{ user.projects_count ?? 0 }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="projects && projects.length > 0" class="q-user-detail__projects">
        <h2 class="q-user-detail__section-title">
          {{ $t('user.detail.projects') }}
        </h2>
        <div class="q-user-detail__projects-list">
          <div
            v-for="project in projects"
            :key="project.id"
            class="q-user-detail__project-item"
            @click="goToProject(project.id)"
          >
            <div class="q-user-detail__project-title-wrapper">
              <h3 class="q-user-detail__project-title">
                {{ project.title }}
              </h3>
              <div class="q-user-detail__project-rating">
                <template v-if="project.score_count > 0">
                  <span class="q-user-detail__rating-value">
                    {{ project.score_avg.toFixed(0) }}
                  </span>
                  <span class="q-user-detail__rating-count">
                    ({{ project.score_count }})
                  </span>
                </template>
                <template v-else>
                  <span class="q-user-detail__rating-empty">
                    {{ $t('project.detail.noRatings') }}
                  </span>
                </template>
              </div>
            </div>
            <p class="q-user-detail__project-description">
              {{ truncateText(project.description, 100) }}
            </p>
            <div v-if="project.language" class="q-user-detail__project-language">
              <Tag
                :value="project.language"
                class="q-user-detail__project-language-badge"
              />
            </div>
            <div class="q-user-detail__project-links" @click.stop>
              <a
                v-if="project.demo_url"
                :href="project.demo_url"
                target="_blank"
                rel="noopener noreferrer"
                class="q-user-detail__project-link"
              >
                {{ $t('project.demo') }}
              </a>
              <a
                v-if="project.repo_url"
                :href="project.repo_url"
                target="_blank"
                rel="noopener noreferrer"
                class="q-user-detail__project-link"
              >
                {{ $t('project.repository') }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="!isProjectsLoading" class="q-user-detail__no-projects">
        <p>{{ $t('user.detail.noProjects') }}</p>
      </div>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QUserDetail'
</style>

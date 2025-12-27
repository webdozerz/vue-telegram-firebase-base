<script setup lang="ts">
import useI18n from '@/shared/composables/useI18n'
import { useAllUsers } from '@/shared/composables/useUsers'

const { t } = useI18n()
const { users, isLoading } = useAllUsers()
</script>

<template>
  <div class="q-users">
    <div class="q-users__header">
      <h1 class="q-users__title">
        {{ t('pages.users.title') }}
      </h1>
    </div>

    <div v-if="isLoading" class="q-users__loading">
      <p>{{ t('common.loading') }}</p>
    </div>

    <div v-else-if="users && users.length > 0" class="q-users__list">
      <div
        v-for="user in users"
        :key="user.id"
        class="q-users__item"
      >
        <div class="q-users__avatar">
          <img
            v-if="user.avatar_url"
            :src="user.avatar_url"
            class="q-users__avatar-img"
          >
        </div>
        <div class="q-users__info">
          <h3
            v-if="user.username"
            class="q-users__name"
          >
            {{ user.username }}
          </h3>
          <p v-if="user.bio" class="q-users__bio">
            {{ user.bio }}
          </p>
          <p
            v-if="Number(user?.projects_count) > 0"
            class="q-users__projects-count"
          >
            {{ t('user.projectsCount', { count: user.projects_count }) }}
          </p>
          <div
            v-if="user.tech_stack && Array.isArray(user.tech_stack) && user.tech_stack.length > 0"
            class="q-users__tech"
          >
            <Tag
              v-for="(item, i) in user.tech_stack"
              :key="i"
              :value="item"
              class="q-users__tech-tag"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-else class="q-users__empty">
      <p>{{ t('user.notFound') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QUsers'
</style>

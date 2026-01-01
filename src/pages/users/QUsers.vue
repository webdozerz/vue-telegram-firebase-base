<script setup lang="ts">
import { useRouter } from 'vue-router'

import { useAllUsers } from '@/shared/composables/useUsers'
import { USkeletonUserCard } from '@/shared/ui'

const router = useRouter()
const { users, isLoading } = useAllUsers()

const goToUser = (userId: string) => {
  router.push(`/users/${userId}`)
}
</script>

<template>
  <div class="q-users">
    <div class="q-users__header">
      <h1 class="q-users__title">
        {{ $t('pages.users.title') }}
      </h1>
    </div>

    <div v-if="isLoading" class="q-users__list">
      <USkeletonUserCard
        v-for="i in 5"
        :key="`user-skeleton-${i}`"
      />
    </div>

    <div v-else-if="users && users.length > 0" class="q-users__list">
      <div
        v-for="(user, index) in users"
        :key="index"
        class="q-users__item"
        @click="goToUser(user.id)"
      >
        <div class="q-users__avatar">
          <img
            v-if="user?.avatar_url"
            :src="user.avatar_url"
            class="q-users__avatar-img"
          >
        </div>
        <div class="q-users__info">
          <h3
            v-if="user?.username"
            class="q-users__name"
          >
            {{ user.username }}
          </h3>
          <p
            v-if="user?.projects_count"
            class="q-users__projects-count"
          >
            {{ $t('user.projectsCount') }}: {{ user.projects_count }}
          </p>
        </div>
      </div>
    </div>

    <div v-else class="q-users__empty">
      <p>{{ $t('user.notFound') }}</p>
    </div>
  </div>
</template>

<style lang="sass" scoped>
@use './QUsers'
</style>

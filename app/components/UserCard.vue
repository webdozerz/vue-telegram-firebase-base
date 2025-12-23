<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { FirestoreUser } from '../types/firestore.types'

interface Props {
  user: FirestoreUser
  rating?: number
}

defineProps<Props>()
const { locale } = useI18n()

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString(locale.value, {
    year: 'numeric',
    month: 'long'
  })
}
</script>

<template>
  <UCard
    class="hover:shadow-lg transition-shadow cursor-pointer"
    @click="$router.push(`/users/${user.id}`)"
  >
    <div class="p-4">
      <div class="flex items-start gap-4">
        <UAvatar
          :src="user.avatar_url || undefined"
          :alt="user.display_name || user.username || $t('common.user')"
          size="lg"
          class="ring-2 ring-primary-100 dark:ring-primary-900 flex-shrink-0"
        />

        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-2 mb-2">
            <div class="flex-1 min-w-0">
              <h3 class="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {{ user.display_name || user.username || $t('common.user') }}
              </h3>
              <p
                v-if="user.username"
                class="text-sm text-gray-600 dark:text-gray-400"
              >
                @{{ user.username }}
              </p>
            </div>

            <div
              v-if="rating !== undefined"
              class="flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400 flex-shrink-0"
            >
              <UIcon
                name="i-lucide-heart"
                class="w-4 h-4"
              />
              <span>{{ rating }}</span>
            </div>
          </div>

          <p
            v-if="user.bio"
            class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2"
          >
            {{ user.bio }}
          </p>

          <div
            v-if="user.tech_stack && user.tech_stack.length > 0"
            class="flex flex-wrap gap-1 mb-2"
          >
            <UBadge
              v-for="tech in user.tech_stack.slice(0, 3)"
              :key="tech"
              color="primary"
              variant="subtle"
              size="sm"
            >
              {{ tech }}
            </UBadge>
            <UBadge
              v-if="user.tech_stack.length > 3"
              color="neutral"
              variant="subtle"
              size="sm"
            >
              +{{ user.tech_stack.length - 3 }}
            </UBadge>
          </div>

          <p class="text-xs text-gray-500 dark:text-gray-500">
            {{ $t('user.memberSince') }} {{ formatDate(user.created_at) }}
          </p>
        </div>
      </div>
    </div>
  </UCard>
</template>

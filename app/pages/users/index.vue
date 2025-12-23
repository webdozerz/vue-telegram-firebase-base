<script setup lang="ts">
const sortOptions = [
  { label: 'По рейтингу', value: 'rating' },
  { label: 'Новые', value: 'newest' }
] as const

const selectedSort = ref<'rating' | 'newest'>('rating')
</script>

<template>
  <div class="min-h-screen pb-20">
    <div class="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            Пользователи
          </h1>
          <USelectMenu
            v-model="selectedSort"
            :options="sortOptions"
            option-attribute="label"
            value-attribute="value"
            size="sm"
          />
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 py-6">
      <UserList :sort-by="selectedSort" />
    </div>
  </div>
</template>

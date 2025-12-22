<script setup lang="ts">
const sortOptions = [
  { label: 'Новые', value: 'newest' },
  { label: 'Популярные', value: 'popular' },
  { label: 'Лучшие', value: 'best' }
] as const

const selectedSort = ref<'newest' | 'popular' | 'best'>('newest')
</script>

<template>
  <div class="min-h-screen pb-20">
    <div class="sticky top-0 z-40 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
      <div class="container mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            Проекты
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
      <ProjectList :sort="selectedSort" />
    </div>
  </div>
</template>

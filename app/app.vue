<script setup>
import { useTelegram } from '../composables/useTelegram'

const { data: projects } = await useFetch('/api/projects', { default: () => ({ projects: [] }) })
const { data: users } = await useFetch('/api/users', { default: () => ({ users: [] }) })
const { data: comments } = await useFetch('/api/comments', { default: () => ({ comments: [] }) })
const { data: likes } = await useFetch('/api/likes', { default: () => ({ likes: [] }) })
const { data: ratings } = await useFetch('/api/ratings', { default: () => ({ ratings: [] }) })
const { data: views } = await useFetch('/api/views', { default: () => ({ views: [] }) })

const { tg } = useTelegram()
</script>

<template>
  <UApp>
    <UMain>
      <div class="container mx-auto p-6">
        <h1 class="text-3xl font-bold mb-6">
          Данные из базы данных
        </h1>

        <section
          v-if="tg"
          class="mb-8"
        >
          <h2 class="text-2xl font-semibold mb-4">
            TG Mini App
          </h2>
          <p class="text-gray-500">
            {{ tg?.initData || 'Не доступно' }}
          </p>
        </section>

        <!-- Проекты -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Проекты ({{ projects?.projects?.length || 0 }})
          </h2>
          <div
            v-if="projects?.projects?.length"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <UCard
              v-for="project in projects.projects"
              :key="project.id"
              class="p-4"
            >
              <h3 class="font-bold text-lg mb-2">
                {{ project.title }}
              </h3>
              <p class="text-sm text-gray-600 mb-2">
                {{ project.description }}
              </p>
              <div class="text-xs text-gray-500">
                <p>ID: {{ project.id }}</p>
                <p>Создан: {{ new Date(project.created_at).toLocaleDateString() }}</p>
                <p v-if="project.demo_url">
                  Demo: <a
                    :href="project.demo_url"
                    target="_blank"
                    class="text-blue-500"
                  >{{ project.demo_url }}</a>
                </p>
                <p v-if="project.repo_url">
                  Repo: <a
                    :href="project.repo_url"
                    target="_blank"
                    class="text-blue-500"
                  >{{ project.repo_url }}</a>
                </p>
                <p v-if="project.score_avg">
                  Средний рейтинг: {{ project.score_avg }}
                </p>
                <p v-if="project.score_count">
                  Количество оценок: {{ project.score_count }}
                </p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет проектов
          </p>
        </section>

        <!-- Пользователи -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Пользователи ({{ users?.users?.length || 0 }})
          </h2>
          <div
            v-if="users?.users?.length"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <UCard
              v-for="user in users.users"
              :key="user.id"
              class="p-4"
            >
              <h3 class="font-bold text-lg mb-2">
                {{ user.display_name || user.username || `User #${user.id}` }}
              </h3>
              <div class="text-xs text-gray-500">
                <p>ID: {{ user.id }}</p>
                <p>Telegram ID: {{ user.telegram_id }}</p>
                <p>Username: {{ user.username || 'Не указан' }}</p>
                <p v-if="user.bio">
                  Bio: {{ user.bio }}
                </p>
                <p>Создан: {{ new Date(user.created_at).toLocaleDateString() }}</p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет пользователей
          </p>
        </section>

        <!-- Комментарии -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Комментарии ({{ comments?.comments?.length || 0 }})
          </h2>
          <div
            v-if="comments?.comments?.length"
            class="space-y-2"
          >
            <UCard
              v-for="comment in comments.comments"
              :key="comment.id"
              class="p-4"
            >
              <p class="mb-2">
                {{ comment.content }}
              </p>
              <div class="text-xs text-gray-500">
                <p>ID: {{ comment.id }}</p>
                <p>Проект ID: {{ comment.project_id }}</p>
                <p>Пользователь ID: {{ comment.user_id }}</p>
                <p v-if="comment.parent_id">
                  Родительский комментарий: {{ comment.parent_id }}
                </p>
                <p>Создан: {{ comment.created_at ? new Date(comment.created_at).toLocaleDateString() : 'Не указано' }}</p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет комментариев
          </p>
        </section>

        <!-- Лайки -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Лайки ({{ likes?.likes?.length || 0 }})
          </h2>
          <div
            v-if="likes?.likes?.length"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <UCard
              v-for="like in likes.likes"
              :key="like.id"
              class="p-4"
            >
              <div class="text-sm">
                <p>ID: {{ like.id }}</p>
                <p>Проект ID: {{ like.project_id }}</p>
                <p>Пользователь ID: {{ like.user_id }}</p>
                <p v-if="like.created_at">
                  Создан: {{ new Date(like.created_at).toLocaleDateString() }}
                </p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет лайков
          </p>
        </section>

        <!-- Рейтинги -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Рейтинги ({{ ratings?.ratings?.length || 0 }})
          </h2>
          <div
            v-if="ratings?.ratings?.length"
            class="space-y-2"
          >
            <UCard
              v-for="rating in ratings.ratings"
              :key="rating.id"
              class="p-4"
            >
              <div class="mb-2">
                <span class="font-bold text-lg">Оценка: {{ rating.score || 'Не указано' }}</span>
              </div>
              <p
                v-if="rating.comment"
                class="mb-2"
              >
                {{ rating.comment }}
              </p>
              <div class="text-xs text-gray-500">
                <p>ID: {{ rating.id }}</p>
                <p>Проект ID: {{ rating.project_id || 'Не указано' }}</p>
                <p>Пользователь ID: {{ rating.user_id || 'Не указано' }}</p>
                <p>Создан: {{ new Date(rating.created_at).toLocaleDateString() }}</p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет рейтингов
          </p>
        </section>

        <!-- Просмотры -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Просмотры ({{ views?.views?.length || 0 }})
          </h2>
          <div
            v-if="views?.views?.length"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <UCard
              v-for="view in views.views"
              :key="view.id"
              class="p-4"
            >
              <div class="text-sm">
                <p>ID: {{ view.id }}</p>
                <p>Проект ID: {{ view.project_id }}</p>
                <p>Пользователь ID: {{ view.user_id || 'Анонимный' }}</p>
                <p v-if="view.viewed_at">
                  Просмотрен: {{ new Date(view.viewed_at).toLocaleDateString() }}
                </p>
              </div>
            </UCard>
          </div>
          <p
            v-else
            class="text-gray-500"
          >
            Нет просмотров
          </p>
        </section>
      </div>
    </UMain>
  </UApp>
</template>

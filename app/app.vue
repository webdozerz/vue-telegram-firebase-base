<script setup lang="ts">
import { useTelegram } from '../composables/useTelegram'
import { useAuth } from '../composables/useAuth'
import { ref, onMounted } from 'vue'

const { data: projects } = await useFetch('/api/projects', { default: () => ({ projects: [] }) })
const { data: users } = await useFetch('/api/users', { default: () => ({ users: [] }) })
const { data: comments } = await useFetch('/api/comments', { default: () => ({ comments: [] }) })
const { data: likes } = await useFetch('/api/likes', { default: () => ({ likes: [] }) })
const { data: ratings } = await useFetch('/api/ratings', { default: () => ({ ratings: [] }) })
const { data: views } = await useFetch('/api/views', { default: () => ({ views: [] }) })

const { tg } = useTelegram()
const { user, token, isAuthenticated, isLoading, autoAuth } = useAuth()

const showToken = ref(false)
const sessionInfo = ref<{ id: string, expiresAt: string, createdAt: string } | null>(null)

// Получаем информацию о сессии из токена и пытаемся авторизоваться
onMounted(async () => {
  console.log('[app.vue] onMounted: компонент смонтирован', {
    hasToken: !!token.value,
    isAuthenticated: isAuthenticated.value,
    isTMA: !!tg.value
  })

  // Если не авторизован, пытаемся авторизоваться
  if (!isAuthenticated.value) {
    console.log('[app.vue] onMounted: пользователь не авторизован, запускаем autoAuth')
    try {
      await autoAuth()
    } catch (error) {
      console.error('[app.vue] onMounted: ошибка при autoAuth', error)
    }
  }

  if (token.value && user.value) {
    try {
      // Декодируем токен для получения информации о сессии
      const tokenParts = token.value.split('.')
      if (tokenParts.length === 3 && tokenParts[1]) {
        const payload = JSON.parse(atob(tokenParts[1]))
        sessionInfo.value = {
          id: payload.jti,
          expiresAt: new Date(payload.exp * 1000).toISOString(),
          createdAt: new Date(payload.iat * 1000).toISOString()
        }
      }
    } catch (error) {
      console.error('[app.vue] Ошибка декодирования токена:', error)
    }
  }
})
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
            {{ tg || 'Не доступно' }}
          </p>
        </section>

        <!-- Статус авторизации -->
        <section class="mb-8">
          <h2 class="text-2xl font-semibold mb-4">
            Статус авторизации
          </h2>
          <UCard class="p-6">
            <div class="flex items-center mb-4">
              <div
                class="w-4 h-4 rounded-full mr-3"
                :class="isAuthenticated ? 'bg-green-500' : 'bg-red-500'"
              />
              <span class="text-lg font-semibold">
                {{ isAuthenticated ? 'Авторизован' : 'Не авторизован' }}
              </span>
              <span
                v-if="isLoading"
                class="ml-4 text-sm text-gray-500"
              >
                Загрузка...
              </span>
            </div>

            <div
              v-if="isAuthenticated && user"
              class="space-y-4"
            >
              <div>
                <h3 class="font-bold text-lg mb-2">
                  Данные пользователя из БД
                </h3>
                <div class="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                  <p>
                    <span class="font-semibold">ID (UUID):</span> {{ user.id }}
                  </p>
                  <p>
                    <span class="font-semibold">Telegram ID:</span> {{ user.telegram_id }}
                  </p>
                  <p>
                    <span class="font-semibold">Username:</span> {{ user.username || 'Не указан' }}
                  </p>
                  <p>
                    <span class="font-semibold">Display Name:</span> {{ user.display_name || 'Не указан' }}
                  </p>
                  <p v-if="user.avatar_url">
                    <span class="font-semibold">Avatar URL:</span>
                    <a
                      :href="user.avatar_url"
                      target="_blank"
                      class="text-blue-500 ml-1"
                    >{{ user.avatar_url }}</a>
                  </p>
                  <p v-if="user.bio">
                    <span class="font-semibold">Bio:</span> {{ user.bio }}
                  </p>
                  <p>
                    <span class="font-semibold">Создан:</span> {{ new Date(user.created_at).toLocaleString('ru-RU') }}
                  </p>
                </div>
              </div>

              <div v-if="sessionInfo">
                <h3 class="font-bold text-lg mb-2">
                  Информация о сессии
                </h3>
                <div class="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                  <p>
                    <span class="font-semibold">Session ID:</span> {{ sessionInfo.id }}
                  </p>
                  <p>
                    <span class="font-semibold">Создана:</span> {{ new Date(sessionInfo.createdAt || '').toLocaleString('ru-RU') }}
                  </p>
                  <p>
                    <span class="font-semibold">Истекает:</span> {{ new Date(sessionInfo.expiresAt || '').toLocaleString('ru-RU') }}
                  </p>
                </div>
              </div>

              <div>
                <h3 class="font-bold text-lg mb-2">
                  JWT Токен
                </h3>
                <div class="bg-gray-50 p-4 rounded-lg">
                  <div class="flex items-center justify-between mb-2">
                    <button
                      class="text-sm text-blue-500 hover:text-blue-700"
                      @click="showToken = !showToken"
                    >
                      {{ showToken ? 'Скрыть токен' : 'Показать токен' }}
                    </button>
                  </div>
                  <div
                    v-if="showToken"
                    class="break-all text-xs font-mono bg-white p-3 rounded border"
                  >
                    {{ token }}
                  </div>
                  <div
                    v-else
                    class="text-xs text-gray-500"
                  >
                    {{ token ? `${token.substring(0, 20)}...${token.substring(token.length - 20)}` : 'Токен не найден' }}
                  </div>
                </div>
              </div>
            </div>

            <div
              v-else
              class="text-gray-500"
            >
              Пользователь не авторизован. Ожидание инициализации Telegram WebApp...
            </div>
          </UCard>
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
              v-for="userItem in users.users"
              :key="userItem.id"
              class="p-4"
            >
              <h3 class="font-bold text-lg mb-2">
                {{ userItem.display_name || userItem.username || `User #${userItem.id}` }}
              </h3>
              <div class="text-xs text-gray-500">
                <p>ID: {{ userItem.id }}</p>
                <p>Telegram ID: {{ userItem.telegram_id }}</p>
                <p>Username: {{ userItem.username || 'Не указан' }}</p>
                <p v-if="userItem.bio">
                  Bio: {{ userItem.bio }}
                </p>
                <p>Создан: {{ new Date(userItem.created_at).toLocaleDateString() }}</p>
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

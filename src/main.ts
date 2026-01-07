import { createApp } from 'vue'
import { VueTelegramPlugin } from 'vue-tg'
import { VueFire, VueFireAuth } from 'vuefire'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'
import { createPinia } from 'pinia'

import { firebaseApp } from '@/config/firebase'
import directives from '@/directives'
import layouts from '@/layouts'
import i18n from '@/plugins/i18n'
import PrimeVueComponents from '@/plugins/primevue'
import veeValidate from '@/plugins/vee-validate'
import { useGlobalLoader } from '@/shared/composables/useGlobalLoader'
import { initToastHelper } from '@/shared/utils/toast-helper/toastHelper'

import App from './App.vue'
import router from './router'

import 'normalize.css'
import '@/styles/styles.sass'
import 'primeicons/primeicons.css'

const pinia = createPinia()

// Создаем QueryClient с настройками по умолчанию
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1 * 60 * 1000, // 1 минута
      gcTime: 5 * 60 * 1000, // 5 минут
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
})

const app = createApp(App)

// Инициализируем VueFire с Firebase app
if (firebaseApp) {
  app.use(VueFire, {
    firebaseApp,
    modules: [
      VueFireAuth(),
    ],
  })
  // Проверка подключения Firebase и VueFire
  console.log('✅ Firebase initialized:', firebaseApp.name)
  console.log('✅ VueFire plugin registered')
}
else {
  console.warn('⚠️ Firebase app not initialized (Node.js context)')
}

app.use(PrimeVueComponents)
app.use(layouts)
app.use(directives)
app.use(i18n)
app.use(veeValidate)
app.use(pinia)
app.use(router)
app.use(VueQueryPlugin, { queryClient, enableDevtoolsV6Plugin: true })
app.use(VueTelegramPlugin)

// Регистрируем глобальный лоадер
const { show: showLoader, hide: hideLoader } = useGlobalLoader()
app.config.globalProperties.$loader = {
  show: showLoader,
  hide: hideLoader,
}

app.mount('#app')

// Инициализируем Toast helper после монтирования приложения
initToastHelper(app)

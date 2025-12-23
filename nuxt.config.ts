// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', 'nuxt-vuefire', '@pinia/nuxt', '@nuxtjs/i18n'],

  devtools: {
    enabled: false
  },

  app: {
    head: {
      viewport: 'width=device-width, initial-scale=1, maximum-scale=1, shrink-to-fit=no, user-scalable=no',
      script: [
        {
          src: 'https://telegram.org/js/telegram-web-app.js?59'
        }
      ]
    }
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      firebaseApiKey: process.env.FIREBASE_API_KEY,
      firebaseAuthDomain: process.env.FIREBASE_AUTH_DOMAIN,
      firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
      firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      firebaseMessagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      firebaseAppId: process.env.FIREBASE_APP_ID
    },
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID,
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY,
    jwtSecret: process.env.JWT_SECRET,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN
  },

  routeRules: {
    '/': {
      prerender: false
    },
    '/profile': {
      ssr: false
    },
    '/**': {
      headers: {
        // Разрешаем встраивание в iframe с собственного домена и доменов Telegram
        'Content-Security-Policy': 'frame-ancestors \'self\' https://*.telegram.org'
      }
    }
  },

  compatibilityDate: '2025-01-15',

  nitro: {
    preset: 'vercel', // для деплоя на Vercel (можно изменить на 'netlify' или 'node-server')
    rollupConfig: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onwarn(warning: any, warn: any) {
        const message = warning.message || warning.toString() || ''
        const id = warning.id || warning.ids?.[0] || ''

        // Подавляем предупреждения о циклических зависимостях в Nitro/Nuxt (внутренние модули)
        if (
          warning.code === 'CIRCULAR_DEPENDENCY'
          && (id.includes('nitropack')
            || id.includes('@nuxt/nitro-server')
            || id.includes('#nitro-internal-virtual')
            || id.includes('#internal/nuxt')
            || message.includes('nitropack')
            || message.includes('@nuxt/nitro-server'))
        ) {
          return
        }

        warn(warning)
      }
    }
  },

  vite: {
    build: {
      rollupOptions: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onwarn(warning: any, warn: any) {
          const message = warning.message || warning.toString() || ''
          const id = warning.id || warning.ids?.[0] || ''

          // Подавляем предупреждения о циклических зависимостях в Nitro/Nuxt (внутренние модули)
          if (
            warning.code === 'CIRCULAR_DEPENDENCY'
            && (id.includes('nitropack')
              || id.includes('@nuxt/nitro-server')
              || id.includes('#nitro-internal-virtual')
              || id.includes('#internal/nuxt')
              || message.includes('nitropack')
              || message.includes('@nuxt/nitro-server'))
          ) {
            return
          }

          warn(warning)
        }
      }
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  i18n: {
    locales: [
      {
        code: 'ru',
        iso: 'ru-RU',
        file: 'ru.json'
      }
    ],
    defaultLocale: 'ru',
    strategy: 'no_prefix',
    lazy: true,
    langDir: 'locales/',
    vueI18n: './i18n.config.ts'
  },

  vuefire: {
    config: {
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      projectId: process.env.FIREBASE_PROJECT_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.FIREBASE_APP_ID
    }
  }
})

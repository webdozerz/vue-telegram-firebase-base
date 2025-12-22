// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/supabase'],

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
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseAnonKey: process.env.SUPABASE_ANON_KEY
    },
    supabaseServiceKey: process.env.SUPABASE_KEY,
    jwtSecret: process.env.JWT_SECRET,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN
  },

  // srcDir: './',

  routeRules: {
    '/': {
      prerender: false
    },
    '/**': {
      headers: {
        // Разрешаем встраивание в iframe с того же домена
        'X-Frame-Options': 'SAMEORIGIN'
        // Для встраивания из любого домена используйте вместо этого:
        // 'Content-Security-Policy': "frame-ancestors *"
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

        // Подавляем предупреждения о неиспользуемых импортах из node_modules Supabase для серверной сборки
        if (
          warning.code === 'UNUSED_EXTERNAL_IMPORT'
          && (message.includes('@supabase')
            || message.includes('PostgrestError')
            || message.includes('FunctionsError')
            || message.includes('FunctionsFetchError')
            || message.includes('FunctionsHttpError')
            || message.includes('FunctionsRelayError')
            || message.includes('FunctionRegion')
            || id.includes('@supabase'))
        ) {
          return
        }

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

          // Подавляем предупреждения о неиспользуемых импортах из node_modules Supabase
          if (
            warning.code === 'UNUSED_EXTERNAL_IMPORT'
            && (message.includes('@supabase')
              || message.includes('PostgrestError')
              || message.includes('FunctionsError')
              || message.includes('FunctionsFetchError')
              || message.includes('FunctionsHttpError')
              || message.includes('FunctionsRelayError')
              || message.includes('FunctionRegion')
              || id.includes('@supabase'))
          ) {
            return
          }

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

  supabase: {
    redirect: false, // Отключаем автоматические редиректы
    redirectOptions: {
      login: '/', // Если редирект все же произойдет, отправлять на главную
      callback: '/',
      exclude: ['/'] // Исключаем главную страницу из защиты
    }
  }
})

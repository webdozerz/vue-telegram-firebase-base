// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@nuxtjs/supabase'],

  devtools: {
    enabled: false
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
    '/': { prerender: true }
  },

  compatibilityDate: '2025-01-15',

  // Для работы с server в production
  nitro: {
    preset: 'node-server' // или 'vercel', 'netlify' в зависимости от хостинга
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})

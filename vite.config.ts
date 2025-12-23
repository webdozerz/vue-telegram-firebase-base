import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import AutoImport from 'unplugin-auto-import/vite'
import { PrimeVueResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import vueDevTools from 'vite-plugin-vue-devtools'

import { dynamicResolvers } from './auto-imports-resolvers'

// https://vite.dev/config/
export default {
  plugins: [
    vue(),
    vueDevTools(),
    Components({
      resolvers: [
        PrimeVueResolver(),
      ],
      dts: true,
      dirs: ['src/shared', 'src/pages', 'src/layouts'],
      deep: true,
      extensions: ['vue'],
      globs: [
        'src/shared/**/*.vue',
        'src/pages/**/*.vue',
        'src/layouts/**/*.vue',
      ],
      types: [{
        from: 'vue-router',
        names: ['RouterLink', 'RouterView'],
      }],
      globalNamespaces: ['PrimeVue'],
    }),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'pinia',
      ],
      dirs: [
        './src/api/services/**',
        './src/shared/composables/**',
        './src/shared/utils/**',
        './src/stores/**',
      ],
      exclude: [
        /[/\\]types\.ts$/,
        /[/\\]api[/\\]types\.ts$/,
        /[/\\]router[/\\]modules[/\\]auth\.ts$/,
      ],
      dts: false,
      vueTemplate: true,
      eslintrc: {
        enabled: true,
        filepath: './.eslintrc-auto-import.json',
        globalsPropValue: 'readonly',
      },
      resolvers: [...dynamicResolvers],
    }),
  ],
  css: {
    preprocessorOptions: {
      sass: {
        additionalData: `
            @use "@/styles/_variables" as *
          `,
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
}

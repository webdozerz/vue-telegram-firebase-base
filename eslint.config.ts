// @ts-check
import antfu from '@antfu/eslint-config'
import pluginQuery from '@tanstack/eslint-plugin-query'
import simpleImportSort from 'eslint-plugin-simple-import-sort'

export default antfu({
  vue: true,
  typescript: true,
  formatters: true,
  stylistic: {
    indent: 2,
    quotes: 'single',
  },
  plugins: {
    'simple-import-sort': simpleImportSort,
    '@tanstack/query': pluginQuery,
  },
  rules: {
    '@tanstack/query/exhaustive-deps': 'error',
    '@tanstack/query/no-rest-destructuring': 'warn',
    '@tanstack/query/stable-query-client': 'error',
    '@tanstack/query/no-unstable-deps': 'error',
    '@tanstack/query/infinite-query-property-order': 'error',
    '@tanstack/query/no-void-query-fn': 'error',
    '@tanstack/query/mutation-property-order': 'error',
    'antfu/top-level-function': 'off',
    'prefer-arrow-callback': 'off',
    'perfectionist/sort-imports': 'off',
    'no-console': 'off',
    'simple-import-sort/imports': [
      'warn',
      {
        groups: [
          // Packages `vue` related packages come first.
          ['^vue', '^@?\\w', '#\\w'],
          // Internal packages.
          ['^@/\\w'],
          // Side effect imports.
          ['^\\u0000'],
          // components
          ['^@/shared/components/\\w'],
          // Parent imports. Put `..` last.
          ['^\\.\\.(?!/?$)', '^\\.\\./?$'],
          // Other relative imports. Put same-folder imports and `.` last.
          ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'],
          // Style imports.
          ['^.+\\.?(css|sass|scss)$'],
        ],
      },
    ],
    'simple-import-sort/exports': 'error',
  },
  ignores: [
    '**/.vscode/**',
    '**/.eslintrc-auto-import.json',
    '**/auto-imports-resolvers.ts',
    '**/auto-imports.d.ts',
    '**/components.d.ts',
    '**/env.d.ts',
    '**/dist/**',
    '**/dist-ssr/**',
    '**/coverage/**',
    '**/node_modules/**',
    '**/.cursor/**',
    '**/docs/**',
    '**/README.md',
    '**/docker-compose.yml',
    '**/types/telegram.d.ts',
  ],
}) as any

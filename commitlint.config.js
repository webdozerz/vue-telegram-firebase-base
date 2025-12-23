export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat', // Новая функциональность
        'fix', // Исправление бага
        'docs', // Документация
        'style', // Форматирование
        'refactor', // Рефакторинг
        'perf', // Улучшение производительности
        'test', // Тесты
        'chore', // Рутинные задачи
        'ci', // CI/CD
        'build', // Сборка
        'revert', // Откат изменений
      ],
    ],
  },
}

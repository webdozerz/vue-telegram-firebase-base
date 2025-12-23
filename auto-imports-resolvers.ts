import type { Resolver } from 'unplugin-auto-import/types'
import { readdirSync } from 'fs'
import { resolve } from 'path'

// Автоматическое определение доступных файлов
function getAvailableFiles(dirPath: string): string[] {
  try {
    const files = readdirSync(resolve(__dirname, dirPath))
    return files
      .filter(file => file.endsWith('.ts') || file.endsWith('.vue'))
      .map(file => file.replace(/\.(ts|vue)$/, ''))
  } catch {
    return []
  }
}

// Динамическое создание резолверов на основе структуры папок
export function createDynamicResolvers() {
  const resolvers: Resolver[] = []

  // Утилиты
  const utils = getAvailableFiles('@/shared/utils')
  resolvers.push((name) => {
    if (utils.includes(name)) {
      return {
        name: 'default',
        from: `@/shared/utils/${name}`,
        as: name
      }
    }
  })

  // Композаблы
  const composables = getAvailableFiles('@')
  resolvers.push((name) => {
    if (name.startsWith('use') && composables.includes(name.replace('use', ''))) {
      return {
        name: 'default',
        from: `@/shared/composables/${name}`,
        as: name
      }
    }
  })

  return resolvers.filter(Boolean) as Resolver[]
}

export const dynamicResolvers = createDynamicResolvers()


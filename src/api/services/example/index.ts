/**
 * Пример API сервиса
 * Демонстрирует структуру и использование apiWrapper
 *
 * Для создания нового сервиса:
 * 1. Скопируйте эту папку и переименуйте example на название вашего модуля
 * 2. Обновите типы в types.ts
 * 3. Реализуйте методы API в index.ts
 * 4. Зарегистрируйте сервис в src/api/services/index.ts
 */

import { DefaultAPI } from '@/api'
import { apiWrapper } from '@/shared/utils/api-wrapper/apiWrapper'

import type { ICreateExample, IExample, IUpdateExample } from './types'

const { get, post, put, delete: del } = apiWrapper(DefaultAPI)

const Example = {
  /**
   * Получить список примеров
   */
  getExamples(params?: { page?: number, limit?: number }): Promise<IExample[]> {
    return get<IExample[]>('examples', params)
  },

  /**
   * Получить пример по ID
   */
  getExample(id: string): Promise<IExample> {
    return get<IExample>(`examples/${id}`)
  },

  /**
   * Создать новый пример
   */
  createExample(data: ICreateExample): Promise<IExample> {
    return post<IExample>('examples', data)
  },

  /**
   * Обновить пример
   */
  updateExample(id: string, data: IUpdateExample): Promise<IExample> {
    return put<IExample>(`examples/${id}`, data)
  },

  /**
   * Удалить пример
   */
  deleteExample(id: string): Promise<void> {
    return del<void>(`examples/${id}`)
  },
}

export default Example

/**
 * Пример типов для API сервиса
 * Замените на типы вашего проекта
 */

export interface IExample {
  id: string
  name: string
  description?: string
  createdAt: string
  updatedAt?: string
}

export interface ICreateExample {
  name: string
  description?: string
}

export interface IUpdateExample {
  name?: string
  description?: string
}

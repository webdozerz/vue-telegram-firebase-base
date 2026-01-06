import type { QueryDocumentSnapshot, Timestamp } from 'firebase/firestore'

import type { TelegramWebApps } from '@/types/telegram'

export interface IProject {
  id: string
  created_at: Timestamp | Date
  title: string
  description: string
  language: string
  demo_url?: string | null
  repo_url?: string | null
  score_avg: number
  score_count: number
  owner_id: string | null // Может быть null для системных проектов
  added_by_system?: boolean // Флаг для проектов, добавленных платформой
  comments_disabled?: boolean // Флаг запрета комментариев
}

export interface ICreateProject {
  title: string
  description: string
  language: string
  demo_url?: string | null
  repo_url: string
  owner_id: string | null // Может быть null для системных проектов
  added_by_system?: boolean // Флаг для проектов, добавленных платформой
  comments_disabled?: boolean // Флаг запрета комментариев
  telegramUserData?: TelegramWebApps.WebAppUser
}

export interface IUpdateProject {
  title?: string
  description?: string
  language?: string
  demo_url?: string | null
  repo_url: string
  comments_disabled?: boolean // Флаг запрета комментариев
}

export interface IRating {
  id: string
  project_id: string
  user_id: string
  score: number
  created_at: Timestamp | Date
}

export interface ICreateRating {
  project_id: string
  user_id: string
  score: number
  created_at: Timestamp
}

export interface ISearchFilters {
  minRating?: number
  languages?: string[]
  dateFrom?: Date
  dateTo?: Date
}

export interface IPaginationParams {
  limit?: number
  startAfter?: QueryDocumentSnapshot | null
}

export interface IPaginatedResponse<T> {
  data: T[]
  lastDoc: QueryDocumentSnapshot | null
  hasMore: boolean
}

export type TSortOrder = 'created_at' | 'score_count' | 'score_avg'
export type TSortDirection = 'asc' | 'desc'

export interface IComment {
  id: string
  project_id: string
  user_id: string
  content: string
  parent_id?: string | null
  created_at: Timestamp | Date
  updated_at: Timestamp | Date
  likes_count: number
  replies_count: number
  // Денормализация для быстрого отображения
  user_display_name: string
  user_avatar_url?: string | null
  user_username?: string | null
}

export interface ICreateComment {
  project_id: string
  user_id: string
  content: string
  parent_id?: string | null
  created_at: Timestamp
  updated_at: Timestamp
  likes_count: number
  replies_count: number
  // Денормализация
  user_display_name: string
  user_avatar_url?: string | null
  user_username?: string | null
}

export interface IUpdateComment {
  content: string
  updated_at: Timestamp
}

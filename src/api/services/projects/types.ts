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
  owner_id: string // Изменено на string для соответствия request.auth.uid
}

export interface ICreateProject {
  title: string
  description: string
  language: string
  demo_url?: string | null
  repo_url: string
  owner_id: string // Изменено на string для соответствия request.auth.uid
  telegramUserData?: TelegramWebApps.WebAppUser
}

export interface IUpdateProject {
  title?: string
  description?: string
  language?: string
  demo_url?: string | null
  repo_url: string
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

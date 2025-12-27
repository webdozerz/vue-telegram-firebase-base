import type { Timestamp } from 'firebase/firestore'

export interface IProject {
  id: string
  created_at: Timestamp | Date
  title: string
  description: string
  language: string
  tags: string[]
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
  tags: string[]
  demo_url?: string | null
  repo_url?: string | null
  owner_id: string // Изменено на string для соответствия request.auth.uid
}

export interface IUpdateProject {
  title?: string
  description?: string
  language?: string
  tags?: string[]
  demo_url?: string | null
  repo_url?: string | null
}

import type { Timestamp } from 'firebase/firestore'

export interface IProject {
  id: string
  created_at: Timestamp | Date
  title: string
  description: string
  tags: string[]
  demo_url?: string | null
  repo_url?: string | null
  score_avg: number
  score_count: number
  owner_id: number
}

export interface ICreateProject {
  title: string
  description: string
  tags: string[]
  demo_url?: string | null
  repo_url?: string | null
  owner_id: number
}

export interface IUpdateProject {
  title?: string
  description?: string
  tags?: string[]
  demo_url?: string | null
  repo_url?: string | null
}

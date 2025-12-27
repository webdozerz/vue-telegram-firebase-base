import type { Timestamp } from 'firebase/firestore'

export interface IUser {
  id: string
  created_at: Timestamp | Date
  telegram_id: string
  username?: string | null
  display_name?: string | null
  avatar_url?: string | null
  bio?: string | null
  tech_stack?: string[] | null
  projects_count?: number
}

/**
 * Типы для Firestore коллекций
 */

export interface FirestoreUser extends Record<string, unknown> {
  id: string
  telegram_id: string
  username: string | null
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  tech_stack: string[] | null
  created_at: string
}

export interface FirestoreProject extends Record<string, unknown> {
  id: string
  owner_id: string // DocumentReference to users
  title: string | null
  description: string | null
  demo_url: string | null
  repo_url: string | null
  tags: string[] | null
  score_avg: number | null
  score_count: number | null
  created_at: string
}

export interface FirestoreComment {
  id: string
  project_id: string // DocumentReference to projects
  user_id: string // DocumentReference to users
  parent_id: string | null // DocumentReference to comments (для вложенных комментариев)
  content: string
  created_at: string | null
  updated_at: string | null
}

export interface FirestoreLike {
  id: string
  project_id: string // DocumentReference to projects
  user_id: string // DocumentReference to users
  created_at: string | null
}

export interface FirestoreRating {
  id: string
  project_id: string | null // DocumentReference to projects
  user_id: string | null // DocumentReference to users
  score: number | null
  comment: string | null
  created_at: string
}

export interface FirestoreView {
  id: string
  project_id: string // DocumentReference to projects
  user_id: string | null // DocumentReference to users (nullable для анонимных просмотров)
  ip_hash: string | null
  viewed_at: string | null
}

export interface FirestoreUserSession extends Record<string, unknown> {
  id: string
  user_id: string | null // DocumentReference to users
  telegram_init_data_hash: string | null
  expires_at: string
  last_active: string | null
  created_at: string | null
}

/**
 * Типы для документов с загруженными связанными данными
 */
export interface ProjectWithAuthor extends Omit<FirestoreProject, 'owner_id'> {
  owner?: FirestoreUser
}

export interface CommentWithUser extends Omit<FirestoreComment, 'user_id' | 'project_id'> {
  user?: FirestoreUser
  project?: FirestoreProject
  parent?: FirestoreComment
}

export interface LikeWithUser extends Omit<FirestoreLike, 'user_id' | 'project_id'> {
  user?: FirestoreUser
  project?: FirestoreProject
}

export interface RatingWithUser extends Omit<FirestoreRating, 'user_id' | 'project_id'> {
  user?: FirestoreUser
  project?: FirestoreProject
}

export interface ViewWithUser extends Omit<FirestoreView, 'user_id' | 'project_id'> {
  user?: FirestoreUser | null
  project?: FirestoreProject
}

/**
 * Типы для создания документов (без id и created_at)
 */
export type CreateUserInput = Omit<FirestoreUser, 'id' | 'created_at'>
export type CreateProjectInput = Omit<FirestoreProject, 'id' | 'created_at'>
export type CreateCommentInput = Omit<FirestoreComment, 'id' | 'created_at' | 'updated_at'>
export type CreateLikeInput = Omit<FirestoreLike, 'id' | 'created_at'>
export type CreateRatingInput = Omit<FirestoreRating, 'id' | 'created_at'>
export type CreateViewInput = Omit<FirestoreView, 'id'>
export type CreateUserSessionInput = Omit<FirestoreUserSession, 'id' | 'created_at'>

/**
 * Типы для обновления документов (все поля опциональны кроме id)
 */
export type UpdateUserInput = Partial<Omit<FirestoreUser, 'id' | 'created_at'>>
export type UpdateProjectInput = Partial<Omit<FirestoreProject, 'id' | 'created_at'>>
export type UpdateCommentInput = Partial<Omit<FirestoreComment, 'id' | 'created_at'>>
export type UpdateRatingInput = Partial<Omit<FirestoreRating, 'id' | 'created_at'>>

import type { FirestoreUser } from '../../app/types/firestore.types'

export type ContextUser = Pick<FirestoreUser, 'id' | 'telegram_id' | 'username' | 'display_name' | 'avatar_url'>

declare module 'h3' {
  interface H3EventContext {
    user?: ContextUser
  }
}

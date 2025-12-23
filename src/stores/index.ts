import { useAuthStore } from './modules/auth'

export const useStore = () => {
  return {
    auth: useAuthStore(),
  }
}

export type AppStore = ReturnType<typeof useStore>

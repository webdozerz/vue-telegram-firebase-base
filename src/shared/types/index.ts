// Общие типы будут экспортироваться отсюда
export interface IOption<T> {
  label?: string | number
  value: T
}

export type Nullable<T> = T | null

export interface IErrorResponse {
  response?: {
    data?: {
      errors?: Array<{
        code?: string
        message?: string
        response?: unknown
      }>
      message?: string
      errorCode?: string
    }
  }
  message?: string
}

export interface IApiError {
  code?: string
  message?: string
  response?: unknown
}

export type ToastType = 'success' | 'error' | 'info' | 'warn'

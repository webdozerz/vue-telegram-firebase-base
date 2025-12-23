export function getErrorMessages(error: unknown): string[] {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string | string[] } } }).response
    if (response?.data?.message) {
      if (Array.isArray(response.data.message)) {
        return response.data.message
      }
      return [response.data.message]
    }
  }
  if (error instanceof Error) {
    return [error.message]
  }
  return ['An unknown error occurred']
}

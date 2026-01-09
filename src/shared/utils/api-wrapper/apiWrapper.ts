import type { XiorInstance, XiorRequestConfig } from 'xior'

export interface ApiRequestOptions {
  data?: unknown
  params?: Record<string, unknown>
  headers?: Record<string, string>
  timeout?: number
  responseType?: 'json' | 'blob' | 'text' | 'arraybuffer'
}

/**
 * Обертка для упрощения работы с API
 * Предоставляет удобные методы для HTTP запросов
 */
export function apiWrapper(instance: XiorInstance) {
  /**
   * GET запрос
   */
  async function get<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const config: XiorRequestConfig = {
      ...(params && { params }),
      ...options,
    }
    const response = await instance.get<T>(url, config)
    return response.data
  }

  /**
   * POST запрос
   */
  async function post<T = unknown>(
    url: string,
    data?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const config: XiorRequestConfig = {
      ...options,
    }
    const response = await instance.post<T>(url, data, config)
    return response.data
  }

  /**
   * PUT запрос
   */
  async function put<T = unknown>(
    url: string,
    data?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const config: XiorRequestConfig = {
      ...options,
    }
    const response = await instance.put<T>(url, data, config)
    return response.data
  }

  /**
   * PATCH запрос
   */
  async function patch<T = unknown>(
    url: string,
    data?: unknown,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const config: XiorRequestConfig = {
      ...options,
    }
    const response = await instance.patch<T>(url, data, config)
    return response.data
  }

  /**
   * DELETE запрос
   */
  async function del<T = unknown>(
    url: string,
    params?: Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<T> {
    const config: XiorRequestConfig = {
      ...(params && { params }),
      ...options,
    }
    const response = await instance.delete<T>(url, config)
    return response.data
  }

  /**
   * GET запрос для файлов (blob)
   */
  async function getBlob(
    url: string,
    params?: Record<string, unknown>,
    options?: ApiRequestOptions,
  ): Promise<Blob> {
    const config: XiorRequestConfig = {
      ...(params && { params }),
      responseType: 'blob',
      ...options,
    }
    const response = await instance.get<Blob>(url, config)
    return response.data
  }

  /**
   * Универсальный запрос
   */
  async function request<T = unknown>(config: XiorRequestConfig): Promise<T> {
    const response = await instance.request<T>(config)
    return response.data
  }

  return {
    get,
    post,
    put,
    patch,
    delete: del,
    getBlob,
    request,
  }
}

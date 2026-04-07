import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/shared/config/env'

type AuthBridge = {
  getAccessToken?: () => string | null
  refreshAccessToken?: () => Promise<string | null>
  onAuthFailure?: () => void
}

let authBridge: AuthBridge = {}
let refreshPromise: Promise<string | null> | null = null

export function configureHttpAuth(nextBridge: AuthBridge) {
  authBridge = nextBridge
}

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const token = authBridge.getAccessToken?.()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest =
      error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    if (!originalRequest) {
      throw error
    }

    const isUnauthorized = error.response?.status === 401
    const isRefreshRequest = originalRequest.url?.includes('/auth/refresh')

    if (!isUnauthorized || originalRequest._retry || isRefreshRequest) {
      throw error
    }

    originalRequest._retry = true

    if (!authBridge.refreshAccessToken) {
      authBridge.onAuthFailure?.()
      throw error
    }

    try {
      if (!refreshPromise) {
        refreshPromise = authBridge
          .refreshAccessToken()
          .finally(() => {
            refreshPromise = null
          })
      }

      const nextAccessToken = await refreshPromise

      if (!nextAccessToken) {
        authBridge.onAuthFailure?.()
        throw error
      }

      originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`
      return httpClient.request(originalRequest)
    } catch {
      authBridge.onAuthFailure?.()
      throw error
    }
  },
)

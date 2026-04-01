import axios from 'axios'
import { httpClient } from '@/shared/http/client'
import type {
  AuthResult,
  AuthTokens,
  AuthUser,
  LoginPayload,
  SignUpPayload,
} from '@/features/auth/types'

type AuthResponse = {
  access_token?: string
  accessToken?: string
  refresh_token?: string
  refreshToken?: string
  user?: AuthUser
}

type RefreshResponse = AuthResponse
type VerifyResponse = {
  detail?: string
  message?: string
  success?: boolean
}
type ForgotPasswordResponse = {
  detail?: string
  message?: string
  success?: boolean
}
type ResetPasswordResponse = {
  detail?: string
  message?: string
  success?: boolean
}
type RegisterResponse = {
  id?: string
  email?: string
  first_name?: string
  last_name?: string
  firstName?: string
  lastName?: string
  user?: {
    id?: string
    email?: string
    first_name?: string
    last_name?: string
    firstName?: string
    lastName?: string
  }
}

function mapAuthPayload(data: AuthResponse, fallbackUser: AuthUser): AuthResult {
  const accessToken = data.access_token ?? data.accessToken
  const refreshToken = data.refresh_token ?? data.refreshToken

  if (!accessToken) {
    throw new Error('Invalid auth response: missing access token.')
  }

  return {
    user: data.user ?? fallbackUser,
    tokens: {
      accessToken,
      refreshToken,
    },
  }
}

export async function loginRequest(payload: LoginPayload): Promise<AuthResult> {
  try {
    const formData = new URLSearchParams({
      username: payload.email,
      password: payload.password,
    })

    const { data } = await httpClient.post<AuthResponse>('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    // If the backend does not return user in login response, keep a minimal profile.
    const fallbackProfile: AuthUser = {
      id: payload.email,
      email: payload.email,
      roles: [],
    }

    return mapAuthPayload(data, fallbackProfile)
  } catch (error) {
    // Some FastAPI stacks expose OAuth2 token endpoint at /auth/token.
    if (!axios.isAxiosError(error) || !error.response) {
      throw error
    }

    if (![404, 405, 415, 422].includes(error.response.status)) {
      throw error
    }

    const formData = new URLSearchParams({
      username: payload.email,
      password: payload.password,
    })

    const { data } = await httpClient.post<AuthResponse>('/auth/token', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    })

    const fallbackProfile: AuthUser = {
      id: payload.email,
      email: payload.email,
      roles: [],
    }

    return mapAuthPayload(data, fallbackProfile)
  }
}

export async function registerRequest(
  payload: SignUpPayload,
): Promise<AuthUser> {
  const { data } = await httpClient.post<RegisterResponse | undefined>('/auth/register', {
    first_name: payload.firstName,
    last_name: payload.lastName,
    email: payload.email,
    password: payload.password,
  })

  const resolved = data?.user ?? data ?? {}

  return {
    id: resolved.id ?? payload.email,
    email: resolved.email ?? payload.email,
    firstName:
      resolved.first_name ?? resolved.firstName ?? payload.firstName,
    lastName:
      resolved.last_name ?? resolved.lastName ?? payload.lastName,
    roles: [],
  }
}

export async function verifyEmailRequest(token: string): Promise<void> {
  await httpClient.get<VerifyResponse>(`/auth/verify-email/${encodeURIComponent(token)}`)
}

export async function forgotPasswordRequest(email: string): Promise<void> {
  const payload = {
    email,
    username: email,
  }

  const candidatePaths = [
    '/auth/forgot-password',
    '/auth/forgot',
    '/auth/password/forgot',
  ]

  for (const path of candidatePaths) {
    try {
      await httpClient.post<ForgotPasswordResponse>(path, payload)
      return
    } catch (error) {
      if (!axios.isAxiosError(error) || !error.response) {
        throw error
      }

      if (![404, 405, 415, 422].includes(error.response.status)) {
        throw error
      }
    }
  }

  throw new Error('Forgot password endpoint is not available.')
}

export async function resetPasswordRequest(
  token: string,
  password: string,
): Promise<void> {
  const payload = {
    token,
    reset_token: token,
    resetToken: token,
    password,
    new_password: password,
    newPassword: password,
  }

  const candidatePaths = [
    '/auth/reset-password',
    '/auth/reset',
    '/auth/password/reset',
  ]

  for (const path of candidatePaths) {
    try {
      await httpClient.patch<ResetPasswordResponse>(path, payload)
      return
    } catch (error) {
      if (!axios.isAxiosError(error) || !error.response) {
        throw error
      }

      if (![404, 405, 415, 422].includes(error.response.status)) {
        throw error
      }
    }
  }

  throw new Error('Reset password endpoint is not available.')
}

export async function refreshSession(refreshToken: string): Promise<AuthTokens> {
  const { data } = await httpClient.post<RefreshResponse>('/auth/refresh', {
    refresh_token: refreshToken,
  })

  const accessToken = data.access_token ?? data.accessToken
  const nextRefreshToken = data.refresh_token ?? data.refreshToken ?? refreshToken

  if (!accessToken) {
    throw new Error('Invalid refresh response: missing access token.')
  }

  return {
    accessToken,
    refreshToken: nextRefreshToken,
  }
}

export async function getProfile(): Promise<AuthUser> {
  try {
    const { data } = await httpClient.get<AuthUser>('/auth/me')
    return data
  } catch {
    const { data } = await httpClient.get<AuthUser>('/users/me')
    return data
  }
}

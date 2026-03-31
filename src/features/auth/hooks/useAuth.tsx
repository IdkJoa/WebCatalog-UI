/* eslint-disable react-refresh/only-export-components */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  getProfile,
  loginRequest,
  refreshSession,
  registerRequest,
} from '@/features/auth/api/authApi'
import type {
  AuthTokens,
  AuthUser,
  LoginPayload,
  SignUpPayload,
} from '@/features/auth/types'
import { configureHttpAuth } from '@/shared/http/client'

type PersistedSession = {
  tokens: AuthTokens
  user: AuthUser
}

type AuthContextValue = {
  user: AuthUser | null
  tokens: AuthTokens | null
  isAuthenticated: boolean
  isBootstrapping: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: SignUpPayload) => Promise<AuthUser>
  logout: () => void
}

const SESSION_STORAGE_KEY = 'webcatalog.auth.session.v1'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)
const initialSession = readStoredSession()

function readStoredSession(): PersistedSession | null {
  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as PersistedSession
  } catch {
    window.localStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }
}

function clearStoredSession() {
  window.localStorage.removeItem(SESSION_STORAGE_KEY)
}

function writeStoredSession(session: PersistedSession) {
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(initialSession?.user ?? null)
  const [tokens, setTokens] = useState<AuthTokens | null>(
    initialSession?.tokens ?? null,
  )
  const isBootstrapping = false

  const clearSession = useCallback(() => {
    setUser(null)
    setTokens(null)
    clearStoredSession()
  }, [])

  const persistSession = useCallback((nextTokens: AuthTokens, nextUser: AuthUser) => {
    setTokens(nextTokens)
    setUser(nextUser)
    writeStoredSession({ tokens: nextTokens, user: nextUser })
  }, [])

  const refreshWithToken = useCallback(
    async (refreshToken: string, currentUser: AuthUser | null) => {
      try {
        const nextTokens = await refreshSession(refreshToken)
        const nextUser = currentUser ?? (await getProfile())
        persistSession(nextTokens, nextUser)
        return nextTokens.accessToken
      } catch {
        clearSession()
        return null
      }
    },
    [clearSession, persistSession],
  )

  const login = useCallback(
    async (payload: LoginPayload) => {
      const result = await loginRequest(payload)
      persistSession(result.tokens, result.user)
      return result.user
    },
    [persistSession],
  )

  const register = useCallback(
    async (payload: SignUpPayload) => {
      return registerRequest(payload)
    },
    [],
  )

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const refreshAccessToken = useCallback(async () => {
    if (!tokens?.refreshToken) {
      return null
    }

    return refreshWithToken(tokens.refreshToken, user)
  }, [tokens, user, refreshWithToken])

  useEffect(() => {
    configureHttpAuth({
      getAccessToken: () => tokens?.accessToken ?? null,
      refreshAccessToken,
      onAuthFailure: clearSession,
    })
  }, [tokens, refreshAccessToken, clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      tokens,
      isAuthenticated: Boolean(tokens?.accessToken && user),
      isBootstrapping,
      login,
      register,
      logout,
    }),
    [user, tokens, isBootstrapping, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}

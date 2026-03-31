export type UserRole = 'admin' | 'editor' | 'viewer' | string

export interface AuthUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  roles: UserRole[]
}

export interface AuthTokens {
  accessToken: string
  refreshToken?: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface SignUpPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface AuthResult {
  user: AuthUser
  tokens: AuthTokens
}

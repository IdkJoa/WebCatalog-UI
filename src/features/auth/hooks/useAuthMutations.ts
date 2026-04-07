import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LoginPayload, SignUpPayload } from '@/features/auth/types'
import {
  forgotPasswordRequest,
  resetPasswordRequest,
} from '@/features/auth/api/authApi'
import { useAuth } from '@/features/auth/hooks/useAuth'

export function useLoginMutation() {
  const { login } = useAuth()

  return useMutation({
    mutationKey: ['auth', 'login'],
    mutationFn: (payload: LoginPayload) => login(payload),
  })
}

export function useRegisterMutation() {
  const { register } = useAuth()

  return useMutation({
    mutationKey: ['auth', 'register'],
    mutationFn: (payload: SignUpPayload) => register(payload),
  })
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'forgot-password'],
    mutationFn: (email: string) => forgotPasswordRequest(email),
  })
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationKey: ['auth', 'reset-password'],
    mutationFn: ({ token, password }: { token: string; password: string }) =>
      resetPasswordRequest(token, password),
  })
}

export function useLogoutMutation() {
  const queryClient = useQueryClient()
  const { logout } = useAuth()

  return useMutation({
    mutationKey: ['auth', 'logout'],
    mutationFn: async () => {
      logout()
      await queryClient.invalidateQueries()
      queryClient.clear()
    },
  })
}

import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must have at least 8 characters.'),
})

export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address.'),
})

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, 'Password must have at least 8 characters.'),
    confirmPassword: z.string().min(8, 'Please confirm your password.'),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match.',
  })

export const signUpSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name is required.'),
    lastName: z.string().trim().min(2, 'Last name is required.'),
    email: z.email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must have at least 8 characters.'),
    confirmPassword: z.string().min(8, 'Please confirm your password.'),
    acceptedTerms: z.literal(true, {
      error: 'You must accept the terms to continue.',
    }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    error: 'Passwords do not match.',
  })

export type LoginSchemaInput = z.infer<typeof loginSchema>
export type ForgotPasswordSchemaInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordSchemaInput = z.infer<typeof resetPasswordSchema>
export type SignUpSchemaInput = z.infer<typeof signUpSchema>

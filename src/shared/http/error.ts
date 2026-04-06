import axios from 'axios'

export function extractErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!axios.isAxiosError(error)) {
    return fallback
  }

  const message =
    (error.response?.data as { detail?: string; message?: string } | undefined)
      ?.detail ??
    (error.response?.data as { detail?: string; message?: string } | undefined)
      ?.message

  if (typeof message === 'string' && message.length > 0) {
    return message
  }

  return fallback
}

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import 'primeicons/primeicons.css'
import './index.css'
import App from './App.tsx'
import { queryClient } from './app/queryClient'
import { AuthProvider } from './features/auth/hooks/useAuth'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)

import { createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '@/features/admin/components/AdminLayout'
import { AdminPlaceholderPage } from '@/features/admin/pages/AdminPlaceholderPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { VerifyPage } from '@/features/auth/pages/VerifyPage'
import { BannerManagerPage } from '@/features/banners/pages/BannerManagerPage'
import { DashboardPage } from '@/routes/DashboardPage'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { RootRedirect } from '@/routes/RootRedirect'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/auth/login',
    element: <LoginPage />,
  },
  {
    path: '/auth/forgot-password',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/auth/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/auth/reset-password/:token',
    element: <ResetPasswordPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/reset-password/:token',
    element: <ResetPasswordPage />,
  },
  {
    path: '/auth/signup',
    element: <SignUpPage />,
  },
  {
    path: '/auth/verify',
    element: <VerifyPage />,
  },
  {
    path: '/auth/verify-email/:token',
    element: <VerifyPage />,
  },
  {
    path: '/verify-email/:token',
    element: <VerifyPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/dashboard',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'banners/new',
            element: <BannerManagerPage />,
          },
          {
            path: 'collections',
            element: (
              <AdminPlaceholderPage
                eyebrow="Catalog"
                title="Collections"
                description="Collections are next in line. The admin shell is ready for the real collection builder once we define the data model."
              />
            ),
          },
          {
            path: 'inventory',
            element: (
              <AdminPlaceholderPage
                eyebrow="Operations"
                title="Inventory"
                description="Inventory management will plug into this workspace after the banner flow and media handling decisions settle."
              />
            ),
          },
          {
            path: 'analytics',
            element: (
              <AdminPlaceholderPage
                eyebrow="Insights"
                title="Analytics"
                description="Analytics hooks can land here once banner performance and content events start flowing through the platform."
              />
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

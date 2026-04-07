import { createBrowserRouter } from 'react-router-dom'
import { CapacityRoute } from '@/routes/CapacityRoute'
import { AdminLayout } from '@/features/admin/components/AdminLayout'
import { AdminPlaceholderPage } from '@/features/admin/pages/AdminPlaceholderPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { VerifyPage } from '@/features/auth/pages/VerifyPage'
import { CategoriesRoute } from '@/routes/CategoriesRoute'
import { CategoriesCatalogRoute } from '@/routes/CategoriesCatalogRoute'
import { CategoryCatalogRoute } from '@/routes/CategoryCatalogRoute'
import { ConditionsAdminRoute } from '@/routes/ConditionsAdminRoute'
import { CreateCategoryRoute } from '@/routes/CreateCategoryRoute'
import { CreateBrandRoute } from '@/routes/CreateBrandRoute'
import { CreateProductRoute } from '@/routes/CreateProductRoute'
import { BannerManagerPage } from '@/features/banners/pages/BannerManagerPage'
import { DashboardPage } from '@/routes/DashboardPage'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { ProductCatalogRoute } from '@/routes/ProductCatalogRoute'
import { WarrantyRoute } from '@/routes/WarrantyRoute'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

import { SiteSettingsPage } from '@/features/site-settings/pages/SiteSettingsPage'
import { SubscriberEmailStudioPage } from '@/features/subscribers/pages/SubscriberEmailStudioPage'
import { TestimonialsPage } from '@/features/testimonials/pages/TestimonialsPage'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />,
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
    path: '/catalog/categories',
    element: <CategoriesCatalogRoute />,
  },
  {
    path: '/catalog/category/:categoryRef',
    element: <CategoryCatalogRoute />,
  },
  {
    path: '/catalog/product/:productId',
    element: <ProductCatalogRoute />,
  },
  {
    path: '/admin/products/create',
    element: <CreateProductRoute />,
  },
  {
    path: '/admin/categories',
    element: <CategoriesRoute />,
  },
  {
    path: '/admin/categories/create',
    element: <CreateCategoryRoute />,
  },
  {
    path: '/admin/conditions',
    element: <ConditionsAdminRoute />,
  },
  {
    path: '/admin/brands/create',
    element: <CreateBrandRoute />,
  },
  {
    path: '/admin/capacity',
    element: <CapacityRoute />,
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
            path: 'email-studio',
            element: <SubscriberEmailStudioPage />,
          },
          {
            path: 'site-settings',
            element: <SiteSettingsPage />,
          },
          {
            path: 'products',
            element: (
              <AdminPlaceholderPage
                eyebrow="Catalog"
                title="Products"
                description="Product management will live here once the catalog data model is ready."
              />
            ),
          },
          {
            path: 'categories',
            element: (
              <AdminPlaceholderPage
                eyebrow="Catalog"
                title="Categories"
                description="Category editing will drop into this section in the next pass."
              />
            ),
          },
          {
            path: 'brands',
            element: (
              <AdminPlaceholderPage
                eyebrow="Catalog"
                title="Brands"
                description="Brand management is reserved for the catalog experience."
              />
            ),
          },
          {
            path: 'promotions',
            element: (
              <AdminPlaceholderPage
                eyebrow="Marketing"
                title="Promotions"
                description="Promotions and campaign scheduling can use this page later."
              />
            ),
          },
          {
            path: 'testimonials',
            element: <TestimonialsPage />,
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
      {
        path: '/admin/warranty',
        element: <WarrantyRoute />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

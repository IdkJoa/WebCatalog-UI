import { createBrowserRouter } from 'react-router-dom'
import { CapacityRoute } from '@/routes/CapacityRoute'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { SignUpPage } from '@/features/auth/pages/SignUpPage'
import { VerifyPage } from '@/features/auth/pages/VerifyPage'
import { CategoriesRoute } from '@/routes/CategoriesRoute'
import { CategoriesCatalogRoute } from '@/routes/CategoriesCatalogRoute'
import { CategoryCatalogRoute } from '@/routes/CategoryCatalogRoute'
import { ConditionsAdminRoute } from '@/routes/ConditionsAdminRoute'
import { CreateCategoryRoute } from '@/routes/CreateCategoryRoute'
import { CreateBrandRoute } from '@/routes/CreateBrandRoute'
import { CreateProductRoute } from '@/routes/CreateProductRoute'
import { NotFoundPage } from '@/routes/NotFoundPage'
import { ProductCatalogRoute } from '@/routes/ProductCatalogRoute'
import { WarrantyRoute } from '@/routes/WarrantyRoute'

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
    path: '/auth/signup',
    element: <SignUpPage />,
  },
  {
    path: '/auth/verify',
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
    path: '/admin/warranty',
    element: <WarrantyRoute />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ROUTES } from '@/shared/lib/constants'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'
import styles from './RouterProvider.module.css'

// Lazy-загрузка страниц — каждая страница грузится только при переходе на неё
const CatalogPage = lazy(() => import('@/pages/CatalogPage'))
const SkillPage = lazy(() => import('@/pages/SkillPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const CreateSkillPage = lazy(() => import('@/pages/CreateSkillPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))

// Layout для сайтовых страниц (с Header и Footer)
const Layout = () => (
  <div className={styles.layout}>
    <Header />
    <div className={styles.content}>
      <Outlet />
    </div>
    <Footer />
  </div>
)

export function AppRouter() {
  return (
    <BrowserRouter>
      {/* Общий Suspense для всех ленивых страниц */}
      <Suspense fallback={<div>Загрузка...</div>}>
        <Routes>
          {/* Сайтовые страницы с общим Layout */}
          <Route element={<Layout />}>
            <Route path={ROUTES.HOME} element={<CatalogPage />} />
            <Route path={ROUTES.SKILL} element={<SkillPage />} />
            <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
            <Route path={ROUTES.ABOUT} element={<AboutPage />} />

            {/* Защищённые маршруты — добавь PrivateRoute обёртку */}
            <Route path={ROUTES.PROFILE} element={<ProfilePage />} />
            <Route path={ROUTES.CREATE} element={<CreateSkillPage />} />

            <Route path="*" element={<NotFoundPage error="404" />} />
          </Route>

          {/* Страницы без Layout (логин и регистрация) */}
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { ROUTES } from '@/shared/lib/constants'
import { Footer } from '@/widgets/Footer'
import { Header } from '@/widgets/Header'
import styles from './RouterProvider.module.css'
import { PrivateRoute } from '../PrivateRoute'
import { AuthLayout } from '@/widgets/AuthLayout'
import { fetchUserById } from '@/api/users'
import { AUTH_CHANGED_EVENT, getAuthUser, isRealAuth } from '@/features/auth/model/authUtils'
import type { User } from '@/entities/user/model/types'

// Lazy-загрузка страниц — каждая страница грузится только при переходе на неё
const CatalogPage = lazy(() => import('@/pages/CatalogPage'))
const SkillPage = lazy(() => import('@/pages/SkillPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const CreateSkillPage = lazy(() => import('@/pages/CreateSkillPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))
const RegistrationFlow = lazy(() => import('@/pages/RegisterPage'))
const AboutPage = lazy(() => import('@/pages/AboutPage'))
const Step1Reg = lazy(() => import('@/pages/RegisterPage/RegisterPageStep1'))
const Step2Reg = lazy(() => import('@/pages/RegisterPage/RegisterPageStep2'))
const Step3Reg = lazy(() => import('@/pages/RegisterPage/RegisterPageStep3'))

type LayoutProps = {
  user: User | null
}

// Layout для сайтовых страниц (с Header и Footer)
const Layout = ({ user }: LayoutProps) => (
  <div className={styles.layout}>
    <Header isAuthenticated={Boolean(user)} user={user ?? undefined} />
    <div className={styles.content}>
      <Outlet />
    </div>
    <Footer />
  </div>
)

export function AppRouter() {
  const [user, setUser] = useState<User | null>(null)

  /**синхронизация react-состояния c текущим пользователя localStorage  */
  const syncAuthUser = async () => {
    const authUser = getAuthUser()

    if (!authUser || !isRealAuth()) {
      setUser(null)
      return
    }
    const foundUser = await fetchUserById(authUser.id)
    setUser(foundUser ?? null)
  }
  /**проверка пользователя при первом запуске */
  useEffect(() => {
    syncAuthUser()
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuthUser)

    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuthUser)
    }
  }, [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      {/* Общий Suspense для всех ленивых страниц */}
      <Suspense fallback={<div>Загрузка...</div>}>
        <Routes>
          {/* Сайтовые страницы с общим Layout */}
          <Route element={<Layout user={user} />}>
            <Route path={ROUTES.HOME} element={<CatalogPage />} />
            <Route path={ROUTES.SKILL} element={<SkillPage />} />
            <Route path={ROUTES.FAVORITES} element={<FavoritesPage />} />
            <Route path={ROUTES.ABOUT} element={<AboutPage />} />

            {/* Защищённые маршруты */}
            <Route
              path={ROUTES.PROFILE}
              element={
                <PrivateRoute>
                  <ProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path={ROUTES.CREATE}
              element={
                <PrivateRoute>
                  <CreateSkillPage />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFoundPage error="404" />} />
          </Route>

          {/* Страницы без Layout (логин и регистрация) */}
          <Route element={<AuthLayout />}>
            <Route
              path={ROUTES.LOGIN}
              element={
                <PrivateRoute onlyUnAuth>
                  <LoginPage />
                </PrivateRoute>
              }
            />
            <Route
              path={ROUTES.REGISTER}
              element={
                <PrivateRoute onlyUnAuth>
                  <RegistrationFlow />
                </PrivateRoute>
              }
            >
              <Route index element={<Step1Reg />} />
              <Route path="step-1" element={<Step1Reg />} />
              <Route path="step-2" element={<Step2Reg />} />
              <Route path="step-3" element={<Step3Reg />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

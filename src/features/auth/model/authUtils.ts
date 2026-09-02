import type { AuthUser } from '@/shared/types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

/** событие синхронизации состояния авторизации
 */
export const AUTH_CHANGED_EVENT = 'auth-changed'

/** ф-я уведомляет об изменении пользователя в localStorage */
function notifyAuthChanged(): void {
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT))
}

/** Читает текущего авторизованного пользователя из localStorage */
export function getAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_USER)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

/** проверка был ли настоящий вход */
export function isRealAuth(): boolean {
  return localStorage.getItem(LOCAL_STORAGE_KEYS.REAL_AUTH) === 'true'
}

/** Сохраняет пользователя и mock-токен в localStorage */
export function saveAuthUser(user: Omit<AuthUser, 'token'>): AuthUser {
  const authUser: AuthUser = { ...user, token: 'mock_token_' + user.id }

  localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_USER, JSON.stringify(authUser))
  localStorage.setItem(LOCAL_STORAGE_KEYS.REAL_AUTH, 'true')

  notifyAuthChanged()

  return authUser
}

/** Удаляет пользователя из localStorage (logout) */
export function clearAuthUser(): void {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_USER)
  localStorage.removeItem(LOCAL_STORAGE_KEYS.REAL_AUTH)

  notifyAuthChanged()
}

// экспортируется - тем же id пользуется завершение регистрации (шаг 3),
// когда для только что "зарегистрированного" человека нет реальной записи
// в users.json и остаётся притвориться существующим мок-пользователем
export const MOCK_CURRENT_USER_ID = 'user-1'

/** Возврат текущего пользователя
 * Если пользователя нет. сохраняет мок-юзера без признаков реального входа
 */
export function ensureMockAuthUser(): AuthUser {
  const authUser = getAuthUser()

  if (authUser) {
    return authUser
  }

  const mockUser: AuthUser = {
    id: MOCK_CURRENT_USER_ID,
    name: 'Гость',
    email: '',
    token: 'mock_token_' + MOCK_CURRENT_USER_ID,
  }

  localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_USER, JSON.stringify(mockUser))

  notifyAuthChanged()

  return mockUser
}

import type { AuthUser } from '@/shared/types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

/** Читает текущего авторизованного пользователя из localStorage */
export function getAuthUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_USER)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

/** Сохраняет пользователя и mock-токен в localStorage */
export function saveAuthUser(user: Omit<AuthUser, 'token'>): AuthUser {
  const authUser: AuthUser = { ...user, token: 'mock_token_' + user.id }
  localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_USER, JSON.stringify(authUser))
  return authUser
}

/** Удаляет пользователя из localStorage (logout) */
export function clearAuthUser(): void {
  localStorage.removeItem(LOCAL_STORAGE_KEYS.AUTH_USER)
}

const MOCK_CURRENT_USER_ID = 'user-1'

/**
 * LoginPage пока не реализована, поэтому по-настоящему войти нельзя, а личному
 * кабинету нужен текущий пользователь. Гарантирует, что в localStorage есть
 * authUser, подставляя мок-пользователя, если никого ещё нет. Как только
 * появится реальный вход, вызовы saveAuthUser() при логине сделают этот
 * бутстрап не нужным — можно будет удалить.
 */
export function ensureMockAuthUser(): AuthUser {
  return getAuthUser() ?? saveAuthUser({ id: MOCK_CURRENT_USER_ID, name: 'Гость', email: '' })
}

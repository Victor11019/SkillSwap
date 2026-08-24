import type { User } from './types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

type OverridesByUserId = Record<string, string[]>

function readOverrides(): OverridesByUserId {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.FAVORITES)
    return raw ? (JSON.parse(raw) as OverridesByUserId) : {}
  } catch {
    return {}
  }
}

function writeOverrides(overrides: OverridesByUserId): void {
  localStorage.setItem(LOCAL_STORAGE_KEYS.FAVORITES, JSON.stringify(overrides))
}

/** Добавляет/убирает skillId из избранного userId, возвращает новый список */
export function toggleFavorite(userId: string, skillId: string, current: string[]): string[] {
  const next = current.includes(skillId)
    ? current.filter((id) => id !== skillId)
    : [...current, skillId]
  const overrides = readOverrides()
  overrides[userId] = next
  writeOverrides(overrides)
  return next
}

/** favoriteIds пользователя с учётом локальных правок (или из мока, если правок ещё не было) */
export function applyFavoriteOverride(user: User): User {
  const overrides = readOverrides()
  return overrides[user.id] ? { ...user, favoriteIds: overrides[user.id] } : user
}

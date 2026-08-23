import type { User } from './types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

export type ProfileOverride = Partial<
  Pick<User, 'name' | 'email' | 'birthDate' | 'gender' | 'city' | 'bio' | 'avatarUrl'>
>

type OverridesByUserId = Record<string, ProfileOverride>

function readOverrides(): OverridesByUserId {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.PROFILE_OVERRIDES)
    return raw ? (JSON.parse(raw) as OverridesByUserId) : {}
  } catch {
    return {}
  }
}

export function saveProfileOverride(userId: string, patch: ProfileOverride): void {
  const overrides = readOverrides()
  overrides[userId] = { ...overrides[userId], ...patch }
  localStorage.setItem(LOCAL_STORAGE_KEYS.PROFILE_OVERRIDES, JSON.stringify(overrides))
}

export function applyProfileOverride(user: User): User {
  return { ...user, ...readOverrides()[user.id] }
}

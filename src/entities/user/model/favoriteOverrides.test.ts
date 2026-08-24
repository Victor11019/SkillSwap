import { describe, it, expect, beforeEach } from 'vitest'
import { toggleFavorite, applyFavoriteOverride } from './favoriteOverrides'
import type { User } from './types'

const baseUser: User = {
  id: 'user-1',
  name: 'Тест',
  email: 't@t.ru',
  avatarUrl: null,
  createdAt: '2024-01-01T00:00:00Z',
  city: 'moscow',
  gender: 'female',
  bio: '',
  birthDate: null,
  subcategoriesWantToLearn: [],
  likesCount: 0,
  favoriteIds: ['skill-2'],
}

describe('favoriteOverrides', () => {
  beforeEach(() => localStorage.clear())

  it('добавляет skillId при первом клике', () => {
    const next = toggleFavorite('user-1', 'skill-5', baseUser.favoriteIds)
    expect(next).toContain('skill-5')
  })

  it('убирает skillId при повторном клике', () => {
    toggleFavorite('user-1', 'skill-5', baseUser.favoriteIds)
    const next = toggleFavorite('user-1', 'skill-5', ['skill-2', 'skill-5'])
    expect(next).not.toContain('skill-5')
  })

  it('applyFavoriteOverride подставляет локальные правки поверх мока', () => {
    toggleFavorite('user-1', 'skill-9', baseUser.favoriteIds)
    const result = applyFavoriteOverride(baseUser)
    expect(result.favoriteIds).toContain('skill-9')
  })
})

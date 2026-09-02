import { beforeEach, describe, expect, it } from 'vitest'
import { saveProfileOverride, applyProfileOverride } from './profileOverrides'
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
  favoriteIds: [],
}

describe('profileOverrides', () => {
  beforeEach(() => localStorage.clear())

  it('applyProfileOverride возвращает пользователя без изменений, если правок не было', () => {
    const result = applyProfileOverride(baseUser)
    expect(result).toEqual(baseUser)
  })

  it('saveProfileOverride сохраняет только переданные поля', () => {
    saveProfileOverride('user-1', { name: 'Новое имя' })
    const result = applyProfileOverride(baseUser)

    expect(result.name).toBe('Новое имя')
    expect(result.email).toBe(baseUser.email)
  })

  it('повторный saveProfileOverride докладывает поля, а не затирает предыдущие правки', () => {
    saveProfileOverride('user-1', { name: 'Новое имя' })
    saveProfileOverride('user-1', { city: 'spb' })

    const result = applyProfileOverride(baseUser)

    expect(result.name).toBe('Новое имя')
    expect(result.city).toBe('spb')
  })

  it('правки не задевают других пользователей', () => {
    saveProfileOverride('user-1', { name: 'Новое имя' })

    const otherUser: User = { ...baseUser, id: 'user-2', name: 'Другой' }
    const result = applyProfileOverride(otherUser)

    expect(result.name).toBe('Другой')
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '@/entities/user/model/types'
import { fetchAllUsers, fetchUserByEmail, fetchUserById, fetchUsers } from './users'

vi.mock('@/shared/lib/delay', () => ({
  delay: vi.fn().mockResolvedValue(undefined),
}))

function makeUser(overrides: Partial<User>): User {
  return {
    id: 'user-1',
    name: 'Анна Смирнова',
    email: 'anna@example.com',
    avatarUrl: null,
    createdAt: '2024-01-01T00:00:00Z',
    city: 'moscow',
    gender: 'female',
    bio: '',
    birthDate: null,
    subcategoriesWantToLearn: [],
    likesCount: 0,
    favoriteIds: [],
    ...overrides,
  }
}

const mockUsers: User[] = [
  makeUser({
    id: 'user-1',
    name: 'Анна Смирнова',
    email: 'Anna.Smirnova@Example.com',
    createdAt: '2024-01-01T00:00:00Z',
  }),
  makeUser({
    id: 'user-2',
    name: 'Дмитрий Петров',
    email: 'dmitry@example.com',
    createdAt: '2024-03-01T00:00:00Z',
  }),
  makeUser({
    id: 'user-3',
    name: 'Анастасия Кузнецова',
    email: 'anastasia@example.com',
    createdAt: '2024-02-01T00:00:00Z',
  }),
]

function mockFetchOk(data: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(data) }),
  )
}

describe('api/users', () => {
  beforeEach(() => {
    mockFetchOk(mockUsers)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('fetchAllUsers', () => {
    it('возвращает список пользователей при успешном ответе', async () => {
      expect(await fetchAllUsers()).toEqual(mockUsers)
    })

    it('бросает ошибку, если ответ сервера не ok', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))

      await expect(fetchAllUsers()).rejects.toThrow('Failed to fetch users')
    })
  })

  describe('fetchUsers', () => {
    it('фильтрует по имени без учёта регистра', async () => {
      const result = await fetchUsers({ search: 'анаст' })
      expect(result.items).toEqual([mockUsers[2]])
      expect(result.total).toBe(1)
    })

    it('сортирует по дате создания (новые первыми) при sort: "new"', async () => {
      const result = await fetchUsers({ sort: 'new' })
      expect(result.items.map((u) => u.id)).toEqual(['user-2', 'user-3', 'user-1'])
    })

    it('пагинирует результат по page/pageSize, total — общее число до пагинации', async () => {
      const result = await fetchUsers({ page: 2, pageSize: 2 })
      expect(result.items).toEqual([mockUsers[2]])
      expect(result.total).toBe(3)
    })

    it('без параметров возвращает всех пользователей в исходном порядке', async () => {
      const result = await fetchUsers()
      expect(result.items).toEqual(mockUsers)
      expect(result.total).toBe(3)
    })
  })

  describe('fetchUserById', () => {
    it('находит пользователя по id', async () => {
      expect(await fetchUserById('user-2')).toEqual(mockUsers[1])
    })

    it('возвращает undefined, если пользователь не найден', async () => {
      expect(await fetchUserById('no-such-id')).toBeUndefined()
    })
  })

  describe('fetchUserByEmail', () => {
    it('находит пользователя по email без учёта регистра и пробелов', async () => {
      expect(await fetchUserByEmail('  anna.smirnova@example.com  ')).toEqual(mockUsers[0])
    })

    it('возвращает undefined, если email не совпадает ни с одним пользователем', async () => {
      expect(await fetchUserByEmail('nobody@example.com')).toBeUndefined()
    })
  })
})

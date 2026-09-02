import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { fetchCatalogSkills } from './catalog'
import { fetchAllSkills } from './skills'
import { fetchAllUsers } from './users'

vi.mock('./skills', () => ({
  fetchAllSkills: vi.fn(),
}))
vi.mock('./users', () => ({
  fetchAllUsers: vi.fn(),
}))
vi.mock('@/shared/lib/delay', () => ({
  delay: vi.fn().mockResolvedValue(undefined),
}))

function makeUser(overrides: Partial<User>): User {
  return {
    id: 'user-1',
    name: 'Пользователь',
    email: 'user@example.com',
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

function makeSkill(overrides: Partial<Skill>): Skill {
  return {
    id: 'skill-1',
    title: 'Навык',
    description: '',
    subcategory: 'team-management',
    tags: [],
    images: [],
    authorId: 'user-1',
    createdAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

const mockUsers: User[] = [
  makeUser({
    id: 'user-1',
    gender: 'female',
    city: 'moscow',
    subcategoriesWantToLearn: ['photography'],
  }),
  makeUser({
    id: 'user-2',
    gender: 'male',
    city: 'spb',
    subcategoriesWantToLearn: ['team-management'],
  }),
  makeUser({ id: 'user-3', gender: 'female', city: 'kazan', subcategoriesWantToLearn: [] }),
]

const mockSkills: Skill[] = [
  makeSkill({
    id: 'skill-1',
    authorId: 'user-1',
    subcategory: 'team-management',
    title: 'Управление командой',
    createdAt: '2024-01-01T00:00:00Z',
  }),
  makeSkill({
    id: 'skill-2',
    authorId: 'user-2',
    subcategory: 'photography',
    title: 'Фотография на смартфон',
    createdAt: '2024-03-01T00:00:00Z',
  }),
  makeSkill({
    id: 'skill-3',
    authorId: 'user-3',
    subcategory: 'marketing',
    title: 'Реклама и маркетинг',
    createdAt: '2024-02-01T00:00:00Z',
  }),
  // "осиротевший" навык — автора с таким id нет среди пользователей
  makeSkill({
    id: 'skill-4',
    authorId: 'user-404',
    subcategory: 'marketing',
    title: 'Навык без автора',
    createdAt: '2024-04-01T00:00:00Z',
  }),
]

describe('fetchCatalogSkills', () => {
  beforeEach(() => {
    vi.mocked(fetchAllSkills).mockResolvedValue(mockSkills)
    vi.mocked(fetchAllUsers).mockResolvedValue(mockUsers)
  })

  it('без фильтров возвращает навыки с найденным автором, исключая "осиротевшие"', async () => {
    const result = await fetchCatalogSkills()
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-1', 'skill-2', 'skill-3'])
    expect(result.total).toBe(3)
  })

  it('type: wantToTeach + subcategories — фильтрует по subcategory самого навыка', async () => {
    const result = await fetchCatalogSkills({
      type: 'wantToTeach',
      subcategories: ['team-management'],
    })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-1'])
  })

  it('type: wantToLearn + subcategories — фильтрует по subcategoriesWantToLearn автора', async () => {
    const result = await fetchCatalogSkills({
      type: 'wantToLearn',
      subcategories: ['team-management'],
    })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-2'])
  })

  it('type: all (по умолчанию) — совпадение либо по навыку, либо по "хочу научиться"', async () => {
    const result = await fetchCatalogSkills({ subcategories: ['team-management'] })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-1', 'skill-2'])
  })

  it('фильтрует по полу автора', async () => {
    const result = await fetchCatalogSkills({ gender: 'female' })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-1', 'skill-3'])
  })

  it('фильтрует по городу автора', async () => {
    const result = await fetchCatalogSkills({ cities: ['spb'] })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-2'])
  })

  it('комбинирует несколько фильтров одновременно (AND)', async () => {
    const result = await fetchCatalogSkills({ gender: 'female', cities: ['moscow'] })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-1'])
  })

  it('фильтрует по названию навыка без учёта регистра', async () => {
    const result = await fetchCatalogSkills({ search: 'РЕКЛАМ' })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-3'])
  })

  it('сортирует newest — сначала более новые', async () => {
    const result = await fetchCatalogSkills({ sort: 'newest' })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-2', 'skill-3', 'skill-1'])
  })

  it('пагинирует результат, total — общее число до пагинации', async () => {
    const result = await fetchCatalogSkills({ page: 2, pageSize: 2 })
    expect(result.items.map((i) => i.skill.id)).toEqual(['skill-3'])
    expect(result.total).toBe(3)
  })
})

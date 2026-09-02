import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Skill } from '@/entities/skill/model/types'
import { saveSkillOverride } from '@/entities/skill/model/skillOverrides'
import { fetchAllSkills, fetchSkillById, fetchSkills } from './skills'

vi.mock('@/shared/lib/delay', () => ({
  delay: vi.fn().mockResolvedValue(undefined),
}))

function makeSkill(overrides: Partial<Skill>): Skill {
  return {
    id: 'skill-1',
    title: 'Управление командой',
    description: '',
    subcategory: 'team-management',
    tags: [],
    images: [],
    authorId: 'user-1',
    createdAt: '2024-01-01T00:00:00Z',
    ...overrides,
  }
}

const mockSkills: Skill[] = [
  makeSkill({
    id: 'skill-1',
    title: 'Управление командой',
    subcategory: 'team-management',
    createdAt: '2024-01-01T00:00:00Z',
  }),
  makeSkill({
    id: 'skill-2',
    title: 'Фотография на смартфон',
    subcategory: 'photography',
    createdAt: '2024-03-01T00:00:00Z',
  }),
  makeSkill({
    id: 'skill-3',
    title: 'Управление финансами',
    subcategory: 'team-management',
    createdAt: '2024-02-01T00:00:00Z',
  }),
]

function mockFetchOk(data: unknown) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve(data) }),
  )
}

describe('api/skills', () => {
  beforeEach(() => {
    localStorage.clear()
    mockFetchOk(mockSkills)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('fetchAllSkills', () => {
    it('возвращает список навыков при успешном ответе', async () => {
      expect(await fetchAllSkills()).toEqual(mockSkills)
    })

    it('бросает ошибку, если ответ сервера не ok', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }))

      await expect(fetchAllSkills()).rejects.toThrow('Failed to fetch skills')
    })

    it('накладывает локальные правки из localStorage (интеграция с applySkillOverrides)', async () => {
      saveSkillOverride({ ...mockSkills[0], title: 'Изменённое название' })

      const result = await fetchAllSkills()
      expect(result.find((s) => s.id === 'skill-1')?.title).toBe('Изменённое название')
    })
  })

  describe('fetchSkills', () => {
    it('фильтрует по subcategory', async () => {
      const result = await fetchSkills({ subcategory: 'team-management' })
      expect(result.items.map((s) => s.id)).toEqual(['skill-1', 'skill-3'])
      expect(result.total).toBe(2)
    })

    it('фильтрует по названию без учёта регистра', async () => {
      const result = await fetchSkills({ search: 'УПРАВЛЕН' })
      expect(result.items.map((s) => s.id)).toEqual(['skill-1', 'skill-3'])
    })

    it('сортирует newest — сначала более новые', async () => {
      const result = await fetchSkills({ sort: 'newest' })
      expect(result.items.map((s) => s.id)).toEqual(['skill-2', 'skill-3', 'skill-1'])
    })

    it('сортирует oldest — сначала более старые', async () => {
      const result = await fetchSkills({ sort: 'oldest' })
      expect(result.items.map((s) => s.id)).toEqual(['skill-1', 'skill-3', 'skill-2'])
    })

    it('пагинирует результат по page/pageSize, total — общее число до пагинации', async () => {
      const result = await fetchSkills({ page: 2, pageSize: 2 })
      expect(result.items.map((s) => s.id)).toEqual(['skill-3'])
      expect(result.total).toBe(3)
    })
  })

  describe('fetchSkillById', () => {
    it('находит навык по id', async () => {
      expect(await fetchSkillById('skill-2')).toEqual(mockSkills[1])
    })

    it('возвращает undefined, если навык не найден', async () => {
      expect(await fetchSkillById('no-such-id')).toBeUndefined()
    })
  })
})

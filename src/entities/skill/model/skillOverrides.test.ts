import { beforeEach, describe, expect, it } from 'vitest'
import type { Skill } from './types'
import { applySkillOverrides, saveSkillOverride } from './skillOverrides'

const mockSkill: Skill = {
  id: 'skill-1',
  title: 'Старое название',
  description: 'Старое описание навыка',
  subcategory: 'team-management',
  tags: [],
  images: ['/old-image.png'],
  authorId: 'user-1',
  createdAt: '2024-01-01T00:00:00Z',
}

describe('skillOverrides', () => {
  beforeEach(() => localStorage.clear())

  it('накладывает изменения поверх навыка из мока', () => {
    saveSkillOverride({ ...mockSkill, title: 'Новое название' })

    expect(applySkillOverrides([mockSkill])[0].title).toBe('Новое название')
  })

  it('добавляет созданный пользователем навык', () => {
    const createdSkill = { ...mockSkill, id: 'skill-created' }
    saveSkillOverride(createdSkill)

    expect(applySkillOverrides([mockSkill])).toEqual([mockSkill, createdSkill])
  })

  it('возвращает моки без изменений, если overrides повреждены', () => {
    localStorage.setItem('skillswap_skill_overrides', '{invalid json')

    expect(applySkillOverrides([mockSkill])).toEqual([mockSkill])
  })
})

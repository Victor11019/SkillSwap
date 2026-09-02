import type { Skill } from './types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

type OverridesBySkillId = Record<string, Skill>

function readOverrides(): OverridesBySkillId {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.SKILL_OVERRIDES)
    return raw ? (JSON.parse(raw) as OverridesBySkillId) : {}
  } catch {
    return {}
  }
}

export function saveSkillOverride(skill: Skill): void {
  const overrides = readOverrides()
  overrides[skill.id] = skill
  localStorage.setItem(LOCAL_STORAGE_KEYS.SKILL_OVERRIDES, JSON.stringify(overrides))
}

/** Накладывает локальные правки на моковые навыки и добавляет созданные навыки. */
export function applySkillOverrides(skills: Skill[]): Skill[] {
  const overrides = readOverrides()
  const mockSkillIds = new Set(skills.map((skill) => skill.id))

  const updatedSkills = skills.map((skill) => overrides[skill.id] ?? skill)
  const createdSkills = Object.values(overrides).filter((skill) => !mockSkillIds.has(skill.id))

  return [...updatedSkills, ...createdSkills]
}

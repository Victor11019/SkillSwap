import type { Skill, SkillType } from '@/entities/skill/model/types'
import { delay } from '@/shared/lib/delay'

const BASE_URL = '/db'

export type SkillsQueryParams = {
  subcategory?: string
    type?: SkillType // 'teach' | 'learn'
    search?: string
    sort?: 'new'
    page?: number
    pageSize?: number
}

export type SkillsResult = {
    items: Skill[]
    total: number
}

async function fetchAllSkills(): Promise<Skill[]> {
    const response = await fetch(`${BASE_URL}/skills.json`)
      if (!response.ok) throw new Error('Failed to fetch skills')
    return response.json()
}

export async function fetchSkills(params: SkillsQueryParams = {}): Promise<SkillsResult> {
    const { subcategory, type, search, sort, page = 1, pageSize = 6 } = params
    
      let items = await fetchAllSkills()
        await delay()
  
    if (subcategory) items = items.filter((s) => s.subcategory === subcategory)
  if (type) items = items.filter((s) => s.type === type)
  if (search) {
    const q = search.toLowerCase()
    items = items.filter((s) => s.title.toLowerCase().includes(q))
  }

  // createdAt - строка (ISO-дата), сравниваем через Date, а не вычитанием строк
  if (sort === 'new') {
    items = [...items].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }

  const total = items.length
  const start = (page - 1) * pageSize
  const paged = items.slice(start, start + pageSize)

  return { items: paged, total }
}

export async function fetchSkillById(id: string): Promise<Skill | undefined> {
  const skills = await fetchAllSkills()
  return skills.find((skill) => skill.id === id)
}

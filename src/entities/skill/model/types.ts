import { SubcategoryKey } from '@/shared/lib/categories'

export type SkillType = 'teach' | 'learn'
export interface Skill {
  id: string
  title: string
  description: string
  type: SkillType
  subcategory: SubcategoryKey
  tags: string[]
  images: string[]
  authorId: string
  createdAt: string
}

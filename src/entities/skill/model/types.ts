import { SubcategoryKey } from '@/shared/lib/categories'

/**
 * Skill всегда представляет то, что автор МОЖЕТ НАУЧИТЬ — у пользователя
 * ровно один такой навык (см. authorId). Отдельного поля type больше нет:
 * оно дублировало User.subcategoriesWantToLearn, который и хранит
 * «хочет научиться» (issue #58).
 */
export interface Skill {
  id: string
  title: string
  description: string
  subcategory: SubcategoryKey
  tags: string[]
  images: string[]
  authorId: string
  createdAt: string
}

import { SubcategoryKey } from '@/shared/lib/categories'
import { CityKey } from '@/shared/lib/cities'

export type SkillFilters = {
  type: 'doesntMatter' | 'wantToLearn' | 'wantToTeach'
  subcategories: SubcategoryKey[]
  gender: 'doesntMatter' | 'male' | 'female'
  city: CityKey[]
  search: string
  sort: 'newest' | 'oldest'
}

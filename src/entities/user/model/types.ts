import { CityKey } from '@/shared/lib/cities'
import { SubcategoryKey } from '@/shared/lib/categories'

export type { AuthUser } from '@/shared/types'
export interface User {
  id: string
  name: string
  email: string
  avatarUrl: string | null
  createdAt: string
  city: CityKey
  age: number
  gender: 'male' | 'female'
  bio: string
  birthDate: string | null
  subcategoriesWantToLearn: SubcategoryKey[]
}

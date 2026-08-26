import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import type { SubcategoryKey } from '@/shared/lib/categories'
import type { CityKey } from '@/shared/lib/cities'
import { fetchAllSkills } from './skills'
import { fetchAllUsers } from './users'
import { delay } from '@/shared/lib/delay'

export type CatalogTypeFilter = 'all' | 'wantToLearn' | 'wantToTeach'
export type CatalogGenderFilter = 'doesntMatter' | 'male' | 'female'

export type CatalogQueryParams = {
  type?: CatalogTypeFilter
  subcategories?: SubcategoryKey[]
  gender?: CatalogGenderFilter
  cities?: CityKey[]
  search?: string
  sort?: 'newest' | 'oldest'
  page?: number
  pageSize?: number
}

export type CatalogItem = {
  skill: Skill
  author: User
}

export type CatalogResult = {
  items: CatalogItem[]
  total: number
}

export async function fetchCatalogSkills(params: CatalogQueryParams = {}): Promise<CatalogResult> {
  const {
    type = 'all',
    subcategories = [],
    gender = 'doesntMatter',
    cities = [],
    search = '',
    sort,
    page = 1,
    pageSize = 6,
  } = params

  const [skills, users] = await Promise.all([fetchAllSkills(), fetchAllUsers()])
  await delay()

  const usersById = new Map(users.map((user) => [user.id, user]))

  let items: CatalogItem[] = skills
    .map((skill) => {
      const author = usersById.get(skill.authorId)
      return author ? { skill, author } : null
    })
    .filter((item): item is CatalogItem => item !== null)

  if (subcategories.length > 0) {
    items = items.filter(({ skill, author }) => {
      const matchesTeach = subcategories.includes(skill.subcategory)
      const matchesLearn = author.subcategoriesWantToLearn.some((sub) =>
        subcategories.includes(sub)
      )
      if (type === 'wantToTeach') return matchesTeach
      if (type === 'wantToLearn') return matchesLearn
      return matchesTeach || matchesLearn
    })
  }

  if (gender !== 'doesntMatter') {
    items = items.filter(({ author }) => author.gender === gender)
  }

  if (cities.length > 0) {
    items = items.filter(({ author }) => cities.includes(author.city))
  }

  if (search) {
    const query = search.toLowerCase()
    items = items.filter(({ skill }) => skill.title.toLowerCase().includes(query))
  }

  if (sort === 'newest' || sort === 'oldest') {
    items = [...items].sort((a, b) => {
      const diff = new Date(b.skill.createdAt).getTime() - new Date(a.skill.createdAt).getTime()
      return sort === 'newest' ? diff : -diff
    })
  }

  const total = items.length
  const start = (page - 1) * pageSize
  const paged = items.slice(start, start + pageSize)

  return { items: paged, total }
}

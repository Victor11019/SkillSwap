import type { User } from '@/entities/user/model/types'
import { delay } from '@/shared/lib/delay'
import { assetUrl } from '@/shared/lib/helpers'

const BASE_URL = assetUrl('/db')

export type UsersQueryParams = {
  search?: string
  sort?: 'new'
  page?: number
  pageSize?: number
}

export type UsersResult = {
  items: User[]
  total: number
}

export async function fetchAllUsers(): Promise<User[]> {
  const response = await fetch(`${BASE_URL}/users.json`)
  if (!response.ok) throw new Error('Failed to fetch users')
  return response.json()
}

export async function fetchUsers(params: UsersQueryParams = {}): Promise<UsersResult> {
  const { search, sort, page = 1, pageSize = 6 } = params

  let items = await fetchAllUsers()
  await delay()

  if (search) {
    const q = search.toLowerCase()
    items = items.filter((u) => u.name.toLowerCase().includes(q))
  }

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

export async function fetchUserById(id: string): Promise<User | undefined> {
  const users = await fetchAllUsers()
  return users.find((user) => user.id === id)
}

export async function fetchUserByEmail(email: string): Promise<User | undefined> {
  const normalizedEmail = email.trim().toLowerCase()
  const users = await fetchAllUsers()

  return users.find((user) => user.email.trim().toLowerCase() === normalizedEmail)
}

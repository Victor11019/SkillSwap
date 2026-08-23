import type { User } from '@/entities/user/model/types'
import { Avatar } from '@/shared/ui/Avatar'
import { cityLabel } from '@/shared/lib/cities'
import { getYearWord } from '@/shared/lib/helpers'
import styles from './AuthorBlock.module.css'

type AuthorBlockProps = Pick<User, 'name' | 'avatarUrl' | 'city' | 'age'>

export function AuthorBlock({ name, avatarUrl, city, age }: AuthorBlockProps) {
  return (
    <div>
      <img src={avatarUrl} />
      <div>
        <h2>{name}</h2>
      </div>
      <div>
        <p>{city}</p>
        <p>{age}</p>
        </div>
    </div>
  )
}

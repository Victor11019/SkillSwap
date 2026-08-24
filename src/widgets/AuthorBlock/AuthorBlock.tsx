import type { User } from '@/entities/user/model/types'
import { Avatar } from '@/shared/ui/Avatar'
import { cityLabel } from '@/shared/lib/cities'
import { getAge, declineAge } from '@/shared/lib/helpers'
import styles from './AuthorBlock.module.css'

type AuthorBlockProps = Pick<User, 'name' | 'avatarUrl' | 'city' | 'birthDate'> & {
  bio?: string
  // compact — мини-карточка в каталоге, full — раскрытая страница навыка
  variant: 'compact' | 'full'
}

export function AuthorBlock({ name, avatarUrl, city, birthDate, bio, variant }: AuthorBlockProps) {
  return (
    <article className={styles.wrapper}>
      <Avatar avatarUrl={avatarUrl} name={name} size={variant === 'full' ? 'large' : 'small'} />
      <h2 className={styles.name}>{name}</h2>
      <p className={styles.meta}>
        {cityLabel(city)}
        {/* birthDate может быть null (не заполнено в профиле) — тогда просто не показываем возраст */}
        {birthDate && `, ${declineAge(getAge(birthDate))}`}
      </p>
      {variant === 'full' && bio && <p className={styles.bio}>{bio}</p>}
    </article>
  )
}

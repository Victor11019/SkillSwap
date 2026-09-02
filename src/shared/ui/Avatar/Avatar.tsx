// small: 48px
// medium: 100px
// large: 244px
import styles from './Avatar.module.css'
type AvatarSize = 'small' | 'medium' | 'large'
import { assetUrl } from '@/shared/lib/helpers'

type AvatarProps = {
  avatarUrl: string | null
  name: string
  size?: AvatarSize
}
const getInitials = (name: string) => {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export const Avatar = ({ avatarUrl, name, size = 'medium' }: AvatarProps) => {
  return (
    <div className={`${styles.avatar} ${styles[size]}`}>
      {avatarUrl ? (
        <img className={styles.image} src={assetUrl(avatarUrl) } alt={name} />
      ) : (
        <span className={styles.fallback}>{getInitials(name)}</span>
      )}
    </div>
  )
}

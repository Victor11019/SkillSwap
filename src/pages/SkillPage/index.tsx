import { useParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { fetchSkillById } from '@/api/skills'
import { fetchUserById } from '@/api/users'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { AuthorBlock } from '@/widgets/AuthorBlock'
import { SkillTag } from '@/shared/ui/SkillTag'
import styles from './SkillPage.module.css'
import { Gallery } from '@/widgets/Gallery'
import { ensureMockAuthUser } from '@/features/auth/model/authUtils'
import { toggleFavorite, applyFavoriteOverride } from '@/entities/user/model/favoriteOverrides'
import { Like } from '@/shared/ui/Like'

export default function SkillPage() {
  const { id } = useParams()

  const [skill, setSkill] = useState<Skill | null>(null)
  const [skillLoading, setSkillLoading] = useState(true)

  const [author, setAuthor] = useState<User | null>(null)
  const [authorLoading, setAuthorLoading] = useState(true)

  useEffect(() => {
    if (!id) return

    fetchSkillById(id).then((result) => {
      setSkill(result ?? null)
      setSkillLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!skill) return

    fetchUserById(skill.authorId).then((result) => {
      setAuthor(result ?? null)
      setAuthorLoading(false)
    })
  }, [skill])

  if (skillLoading)
    return (
      <main className={styles.page}>
        <p className={styles.status}>Загрузка...</p>
      </main>
    )

  if (!skill)
    return (
      <main className={styles.page}>
        <p className={styles.status}>Навык не найден</p>
      </main>
    )

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <aside className={styles.aside}>
          {authorLoading ? (
            <p className={styles.status}>Загрузка автора...</p>
          ) : (
            author && (
              <AuthorBlock
                name={author.name}
                avatarUrl={author.avatarUrl}
                city={author.city}
                birthDate={author.birthDate}
                bio={author.bio}
                variant="full"
              />
            )
          )}
        </aside>

        <div className={styles.content}>
          <h1 className={styles.title}>{skill.title}</h1>

          <Gallery images={skill.images} className={styles.gallery} />

          <div className={styles.tagsList}>
            {skill.tags.map((tag) => (
              <SkillTag key={tag} title={'card'} label={tag} />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

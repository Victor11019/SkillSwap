import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAllSkills } from '@/api/skills'
import { fetchAllUsers } from '@/api/users'
import { applyFavoriteOverride, toggleFavorite } from '@/entities/user/model/favoriteOverrides'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { getAuthUser } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { SkillCard } from '@/widgets/SkillCard'
import styles from './FavoritesPage.module.css'

type FavoriteCard = {
  skill: Skill
  author: User
}

export default function FavoritesPage() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [skills, setSkills] = useState<Skill[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const authUser = getAuthUser()

    if (!authUser) {
      setIsLoading(false)
      return
    }

    Promise.all([fetchAllSkills(), fetchAllUsers()])
      .then(([loadedSkills, loadedUsers]) => {
        const user = loadedUsers.find(({ id }) => id === authUser.id)
        setCurrentUser(user ? applyFavoriteOverride(user) : null)
        setSkills(loadedSkills)
        setUsers(loadedUsers)
      })
      .catch(() => setError('Не удалось загрузить избранные навыки. Попробуйте ещё раз.'))
      .finally(() => setIsLoading(false))
  }, [])

  const favoriteCards = useMemo<FavoriteCard[]>(() => {
    if (!currentUser) return []

    const usersById = new Map(users.map((user) => [user.id, user]))
    return skills.reduce<FavoriteCard[]>((cards, skill) => {
      const author = usersById.get(skill.authorId)
      if (currentUser.favoriteIds.includes(skill.id) && author) cards.push({ skill, author })
      return cards
    }, [])
  }, [currentUser, skills, users])

  const handleFavoriteClick = (skillId: string) => {
    if (!currentUser) return

    const favoriteIds = toggleFavorite(currentUser.id, skillId, currentUser.favoriteIds)
    setCurrentUser({ ...currentUser, favoriteIds })
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Избранное</h1>

      {isLoading && (
        <p className={styles.status} role="status">
          Загрузка…
        </p>
      )}

      {!isLoading && error && <p className={styles.status} role="alert">{error}</p>}

      {!isLoading && !error && favoriteCards.length > 0 && (
        <div className={styles.grid}>
          {favoriteCards.map(({ skill, author }) => (
            <SkillCard
              key={skill.id}
              skill={skill}
              author={author}
              isFavorite
              onFavoriteClick={() => handleFavoriteClick(skill.id)}
            />
          ))}
        </div>
      )}

      {!isLoading && !error && favoriteCards.length === 0 && (
        <section className={styles.emptyState} aria-labelledby="empty-favorites-title">
          <h2 id="empty-favorites-title">В избранном пока ничего нет</h2>
          <p>Добавляйте понравившиеся навыки сердечком, чтобы быстро вернуться к ним.</p>
          <Button variant="primary" onClick={() => navigate(ROUTES.HOME)}>
            Вернуться в каталог
          </Button>
        </section>
      )}
    </main>
  )
}

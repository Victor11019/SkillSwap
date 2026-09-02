import { useNavigate } from 'react-router-dom'
import { RequestBanner } from './RequestBanner'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { getCategoryBySubcategory } from '@/shared/lib/categories'
import { ROUTES } from '@/shared/lib/constants'
import { AuthorBlock } from '@/widgets/AuthorBlock'
import { SkillTag } from '@/shared/ui/SkillTag'
import { Like } from '@/shared/ui/Like'
import { Button } from '@/shared/ui/Button'

import styles from './SkillCard.module.css'

interface SkillCardProps {
  skill: Skill
  author: User
  isFavorite?: boolean
  onFavoriteClick?: () => void
  requestSenderName?: string
}

export function SkillCard({
  skill,
  author,
  isFavorite = false,
  onFavoriteClick,
  requestSenderName,
}: SkillCardProps) {
  const navigate = useNavigate()

  const skillCategory = getCategoryBySubcategory(skill.subcategory)

  const visibleWantToLearn = author.subcategoriesWantToLearn[0]
  const hiddenWantToLearnCount = author.subcategoriesWantToLearn.length - 1

  const handleDetailsClick = () => {
    navigate(ROUTES.SKILL.replace(':id', skill.id))
  }

  if (requestSenderName) {
    return <RequestBanner senderName={requestSenderName} onDetailsClick={handleDetailsClick} />
  }

  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <AuthorBlock
          name={author.name}
          avatarUrl={author.avatarUrl}
          city={author.city}
          birthDate={author.birthDate}
          variant="compact"
        />

        <Like
          active={isFavorite}
          onClick={onFavoriteClick}
        />
      </div>

      <div className={styles.content}>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Может научить:</h3>

          <div className={styles.tags}>
            <SkillTag
              title="card"
              category={skillCategory}
              subCategory={skill.subcategory}
              label={skill.title}
            />
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Хочет научиться:</h3>

          <div className={styles.tags}>
            <SkillTag
              key={visibleWantToLearn}
              title="card"
              category={getCategoryBySubcategory(visibleWantToLearn)}
              subCategory={visibleWantToLearn}
            />

            {hiddenWantToLearnCount > 0 && (
              <SkillTag
                title="more"
                count={hiddenWantToLearnCount}
              />
            )}
          </div>
        </div>
      </div>

      <Button
        className={styles.detailsButton}
        variant="primary"
        onClick={handleDetailsClick}
      >
        Подробнее
      </Button>
    </article>
  )
}

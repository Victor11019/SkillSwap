import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAllSkills } from '@/api/skills'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import { CardSection } from '@/shared/ui/CardSection'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'

type MySkillsProps = {
  user: User
}

export function MySkills({ user }: MySkillsProps) {
  const [skills, setSkills] = useState<Skill[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    fetchAllSkills()
      .then((items) => {
        /**оставляем навыки текущего пользователя */
        const userSkills = items.filter((skill) => skill.authorId === user.id)
        setSkills(userSkills)
      })
      .finally(() => setIsLoading(false))
  }, [user.id])

  if (isLoading) {
    return <p>Загрузка...</p>
  }

  if (skills.length === 0) {
    return (
      <div>
        <p>Навыки отсутствуют</p>
        <Button variant="primary" onClick={() => navigate(ROUTES.CREATE)}>
          + Добавить навык
        </Button>
      </div>
    )
  }

  const cardList = skills.map((skill) => ({
    skill,
    author: user,
  }))

  return (
    <CardSection title="Мои навыки" cardList={cardList} cardQuantity={cardList.length}>
      <Button variant="secondary" onClick={() => navigate(ROUTES.CREATE)}>
        Редактировать навык
      </Button>
    </CardSection>
  )
}

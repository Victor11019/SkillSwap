import { useEffect, useState } from 'react'
import { fetchUserById } from '@/api/users'
import { applyProfileOverride } from '@/entities/user/model/profileOverrides'
import type { User } from '@/entities/user/model/types'
import { ensureMockAuthUser } from '@/features/auth/model/authUtils'
import { PersonalDataForm } from './PersonalDataForm'
import requestIcon from './icons/request.svg'
import messageIcon from './icons/message-text.svg'
import likeIcon from './icons/like.svg'
import ideaIcon from './icons/idea.svg'
import userIcon from './icons/user.svg'
import styles from './ProfilePage.module.css'

// Остальные вкладки — по указанию наставника не реализуются даже как заглушки
// с логикой, только статичные пункты меню (см. кикофф, «Открытые вопросы»)
const SIDEBAR_ITEMS = [
  { label: 'Заявки', icon: requestIcon },
  { label: 'Мои обмены', icon: messageIcon },
  { label: 'Избранное', icon: likeIcon },
  { label: 'Мои навыки', icon: ideaIcon },
  { label: 'Личные данные', icon: userIcon },
] as const

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const authUser = ensureMockAuthUser()

    fetchUserById(authUser.id)
      .then((found) => setUser(found ? applyProfileOverride(found) : null))
      .finally(() => setIsLoading(false))
  }, [])

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <aside className={styles.sidebar}>
          <nav>
            <ul className={styles.sidebarList}>
              {SIDEBAR_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className={
                    item.label === 'Личные данные' ? styles.sidebarItemActive : styles.sidebarItem
                  }
                >
                  <img src={item.icon} alt="" className={styles.sidebarIcon} />
                  {item.label}
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <section className={styles.content}>
          {isLoading && <p>Загрузка...</p>}
          {!isLoading && !user && <p>Не удалось загрузить профиль</p>}
          {user && <PersonalDataForm user={user} onSaved={setUser} />}
        </section>
      </div>
    </main>
  )
}

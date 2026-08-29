import { useEffect, useState, type KeyboardEvent } from 'react'
import { fetchUserById } from '@/api/users'
import { applyProfileOverride } from '@/entities/user/model/profileOverrides'
import type { User } from '@/entities/user/model/types'
import { ensureMockAuthUser } from '@/features/auth/model/authUtils'
import { PersonalDataForm } from './PersonalDataForm'
import { IncomingRequests } from './IncomingRequests'
import { MySkills } from './MySkills'
import { MyExchanges } from './MyExchanges'
import requestIcon from './icons/request.svg'
import messageIcon from './icons/message-text.svg'
import likeIcon from './icons/like.svg'
import ideaIcon from './icons/idea.svg'
import userIcon from './icons/user.svg'
import styles from './ProfilePage.module.css'

type TabKey = 'requests' | 'personalData' | 'mySkills' | 'myExchanges'

type SidebarItem = {
  label: string
  icon: string
  tabKey?: TabKey
}

// «Избранное» по-прежнему не реализуются даже
// как заглушки с логикой — только статичный пункт меню (см. кикофф,
// «Открытые вопросы»). «Заявки» и «Личные данные» и «Мои навыки» «Мои обмены», — уже рабочие вкладки.
const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: 'Заявки', icon: requestIcon, tabKey: 'requests' },
  { label: 'Мои обмены', icon: messageIcon, tabKey: 'myExchanges' },
  { label: 'Избранное', icon: likeIcon },
  { label: 'Мои навыки', icon: ideaIcon, tabKey: 'mySkills' },
  { label: 'Личные данные', icon: userIcon, tabKey: 'personalData' },
]

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<TabKey>('personalData')

  useEffect(() => {
    const authUser = ensureMockAuthUser()

    fetchUserById(authUser.id)
      .then((found) => setUser(found ? applyProfileOverride(found) : null))
      .finally(() => setIsLoading(false))
  }, [])

  const handleTabKeyDown = (event: KeyboardEvent<HTMLLIElement>, tabKey: TabKey) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setActiveTab(tabKey)
    }
  }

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
                    item.tabKey === activeTab ? styles.sidebarItemActive : styles.sidebarItem
                  }
                  role={item.tabKey ? 'button' : undefined}
                  tabIndex={item.tabKey ? 0 : undefined}
                  onClick={item.tabKey ? () => setActiveTab(item.tabKey as TabKey) : undefined}
                  onKeyDown={
                    item.tabKey
                      ? (event) => handleTabKeyDown(event, item.tabKey as TabKey)
                      : undefined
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
          {user && activeTab === 'personalData' && (
            <PersonalDataForm user={user} onSaved={setUser} />
          )}
          {user && activeTab === 'requests' && <IncomingRequests user={user} />}
          {user && activeTab === 'mySkills' && <MySkills user={user} />}
          {user && activeTab === 'myExchanges' && <MyExchanges user={user} />}
        </section>
      </div>
    </main>
  )
}

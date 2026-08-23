import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'

import { Logo } from '@/shared/ui/Logo'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import styles from './Header.module.css'
import { SkillsFlyout } from '@/shared/ui/SkillsFlyout'

export const Header = () => {
  const navigate = useNavigate()
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const anchorRef = useRef<HTMLAnchorElement>(null)
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!anchorRef.current) return
    e.preventDefault()
    setIsFlyoutOpen((open) => !open)
  }

  const handleLoginClick = () => {
    navigate(ROUTES.LOGIN)
  }

  const handleRegisterClick = () => {
    navigate(ROUTES.REGISTER)
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* Логотип */}
        <Link to={ROUTES.HOME} className={styles.logoLink}>
          <Logo />
        </Link>

        {/* Навигация */}
        <nav className={styles.nav}>
          <Link to={ROUTES.ABOUT} className={styles.navLink}>
            О проекте
          </Link>

          <Link to={'/'} className={styles.navLink} onClick={handleLinkClick} ref={anchorRef}>
            <span>Все навыки</span>
            <div className={`${styles.arrow} ${isFlyoutOpen && styles.open}`}></div>
          </Link>

          {/* Поиск */}
          <div className={styles.searchWrapper}>
            <Input
              variant="search"
              placeholder="Искать навык"
              // Позже будет связан с глобальным состоянием
            />
          </div>
        </nav>

        {/* Кнопки аутентификации (добавила сюда переход через UseNavigate или лучше сделать просто Link? ) */}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleLoginClick}>
            Войти
          </Button>
          <Button variant="primary" onClick={handleRegisterClick}>
            Зарегистрироваться
          </Button>
        </div>
        <SkillsFlyout
          isOpen={isFlyoutOpen}
          onClose={() => setIsFlyoutOpen(false)}
          anchorRef={anchorRef}
          placement="under-header"
        />
      </div>
    </header>
  )
}

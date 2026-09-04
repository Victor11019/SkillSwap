import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { Avatar } from '@/shared/ui/Avatar'
import { Like } from '@/shared/ui/Like'
import type { User } from '@/entities/user/model/types'
import styles from './Header.module.css'
import { SkillsFlyout } from '@/shared/ui/SkillsFlyout'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setSearch } from '@/widgets/Filters/FiltersSlice'
// #90: панель уведомлений по колокольчику
import { NotificationsPanel } from '@/widgets/NotificationsPanel'
import { clearAuthUser, ensureMockAuthUser } from '@/features/auth/model/authUtils'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'

const SEARCH_DEBOUNCE_MS = 400

// пропсы для переключения Header между состояниями
// для авторизованного состояния используется только необходимое Header и поле User
type HeaderProps = {
  isAuthenticated?: boolean
  user?: Pick<User, 'name' | 'avatarUrl'>
}

export const Header = ({ isAuthenticated = false, user }: HeaderProps) => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const reduxSearch = useAppSelector((state) => state.filters.search)

  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const anchorRef = useRef<HTMLAnchorElement>(null)

  // #90: панель уведомлений по колокольчику
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const notificationsAnchorRef = useRef<HTMLButtonElement>(null)

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const profileAnchorRef = useRef<HTMLButtonElement>(null)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  useOutsideClickClose({
    isOpen: isProfileMenuOpen,
    rootRef: profileMenuRef,
    onChange: setIsProfileMenuOpen,
    anchorRef: profileAnchorRef,
  })

  // локальный текст инпута — обновляется сразу при вводе,
  // а в стор (и дальше в фильтрацию каталога) улетает с задержкой
  const [searchValue, setSearchValue] = useState(reduxSearch)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // если поиск сбросили извне (например, кнопкой «Сбросить» в Filters) —
  // подхватываем актуальное значение и в самом инпуте
  useEffect(() => {
    setSearchValue(reduxSearch)
  }, [reduxSearch])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      dispatch(setSearch(value))
    }, SEARCH_DEBOUNCE_MS)
  }

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!anchorRef.current) return
    e.preventDefault()
    setIsFlyoutOpen((open) => !open)
  }
  const handleLoginClick = () => {
    navigate(ROUTES.LOGIN, { state: { from: location } })
  }
  const handleRegisterClick = () => {
    navigate(ROUTES.REGISTER)
  }
  // #90: было временной заглушкой (console.log) — теперь открывает NotificationsPanel
  const handleNotificationsClick = () => {
    setIsProfileMenuOpen(false)
    setIsNotificationsOpen((open) => !open)
  }

  const handleFavoritesClick = () => {
    navigate(ROUTES.FAVORITES)
  }

  const handleProfileMenuClick = () => {
    setIsNotificationsOpen(false)
    setIsProfileMenuOpen((open) => !open)
  }

  const handleProfileClick = () => {
    setIsProfileMenuOpen(false)
    navigate(ROUTES.PROFILE)
  }

  const handleLogoutClick = () => {
    setIsProfileMenuOpen(false)
    clearAuthUser()
    navigate(ROUTES.HOME)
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
              value={searchValue}
              onChange={handleSearchChange}
            />
          </div>
        </nav>
        {/* Кнопки аутентификации (добавила сюда переход через UseNavigate или лучше сделать просто Link? ) */}
        {/* правая область Header меняется в зависимости от состояния */}
        <div className={styles.actions}>
          {isAuthenticated && user ? (
            <div className={styles.user}>
              <button
                type="button"
                ref={notificationsAnchorRef}
                className={styles.notificationButton}
                onClick={handleNotificationsClick}
                aria-label="Уведомления"
              >
                <svg
                  width="19"
                  height="20"
                  viewBox="0 0 19 20"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    d="M0.778958 12.243C0.587258 13.4976 1.44316 14.3679 2.49076 14.8017C6.50746 16.4667 12.0965 16.4667 16.1132 14.8017C17.1608 14.3679 18.0167 13.4967 17.825 12.243C17.708 11.4717 17.1257 10.83 16.6946 10.2027C16.1303 9.3711 16.0745 8.4648 16.0736 7.5C16.0745 3.7722 13.0433 0.75 9.30196 0.75C5.56066 0.75 2.52946 3.7722 2.52946 7.5C2.52946 8.4648 2.47366 9.372 1.90846 10.2027C1.47826 10.83 0.896858 11.4717 0.778958 12.243Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5.70117 16.0508C6.11337 17.6033 7.56957 18.7508 9.30117 18.7508C11.0337 18.7508 12.4881 17.6033 12.9012 16.0508"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={styles.notificationDot} aria-hidden="true" />
              </button>
              {/* Избранное и лайксКаунт*/}
              <div className={styles.likes}>
                <Like onClick={handleFavoritesClick} />
              </div>
              <span className={styles.userName}>{user.name}</span>
              <button
                type="button"
                ref={profileAnchorRef}
                className={styles.profileButton}
                onClick={handleProfileMenuClick}
                aria-label="Открыть меню профиля"
                aria-haspopup="menu"
                aria-expanded={isProfileMenuOpen}
              >
                <Avatar avatarUrl={user.avatarUrl} name={user.name} size="small" />
              </button>
            </div>
          ) : (
            <>
              <Button variant="secondary" onClick={handleLoginClick}>
                Войти
              </Button>
              <Button variant="primary" onClick={handleRegisterClick}>
                Зарегистрироваться
              </Button>
            </>
          )}
        </div>
        {isAuthenticated && user && isProfileMenuOpen && (
          <div ref={profileMenuRef} className={styles.profileMenu} role="menu">
            <button
              type="button"
              className={styles.profileMenuItem}
              role="menuitem"
              onClick={handleProfileClick}
            >
              Личный кабинет
            </button>
            <button
              type="button"
              className={styles.profileMenuItem}
              role="menuitem"
              onClick={handleLogoutClick}
            >
              Выйти из аккаунта
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M14 8L18 12M18 12L14 16M18 12H6M15 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H15"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        )}
        <SkillsFlyout
          isOpen={isFlyoutOpen}
          onClose={() => setIsFlyoutOpen(false)}
          anchorRef={anchorRef}
          placement="under-header"
        />
        {/* #90: панель уведомлений, открывается по колокольчику выше */}
        {isAuthenticated && (
          <NotificationsPanel
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            anchorRef={notificationsAnchorRef}
            userId={ensureMockAuthUser().id}
          />
        )}
      </div>
    </header>
  )
}

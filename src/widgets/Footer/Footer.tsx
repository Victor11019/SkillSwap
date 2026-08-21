import { Link } from 'react-router-dom'
import { Logo } from '@/shared/ui/Logo'
import { ROUTES } from '@/shared/lib/constants'
import styles from './Footer.module.css'

const FOOTER_COLUMNS = [
  [
    { label: 'О проекте', to: ROUTES.ABOUT },
    { label: 'Все навыки', to: ROUTES.HOME },
  ],
  [
    { label: 'Контакты', to: ROUTES.CONTACTS },
    { label: 'Блог', to: ROUTES.BLOG },
  ],
  [
    { label: 'Политика конфиденциальности', to: ROUTES.PRIVACY },
    { label: 'Пользовательское соглашение', to: ROUTES.TERMS },
  ],
] as const

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.top}>
          <Logo />
          <nav className={styles.columns} aria-label="Дополнительная навигация">
            {FOOTER_COLUMNS.map((column) => (
              <ul key={column[0].to} className={styles.column}>
                {column.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>
        <p className={styles.copyright}>SkillSwap — {year}</p>
      </div>
    </footer>
  )
}

import { Link } from 'react-router-dom'
import { Logo } from '@/shared/ui/Logo'
import { ROUTES } from '@/shared/lib/constants'
import styles from './Footer.module.css'
import { SkillsFlyout } from '@/shared/ui/SkillsFlyout'
import { useRef, useState } from 'react'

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
  const year = new Date().getFullYear();

  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!anchorRef.current) return;
      e.preventDefault();
    setIsFlyoutOpen((open) => !open);
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
          <div className={styles.top}>
        <Link to={ROUTES.HOME} className={styles.logoLink}>
          <Logo />
        </Link>
          <nav className={styles.columns} aria-label="Дополнительная навигация">
            {FOOTER_COLUMNS.map((column) => (
              <ul key={column[0].to} className={styles.column}>
                {column.map((link) => {
                  if (link.label === 'Все навыки') {
                    return (
                      <li key={link.to}>
                        <Link
                          to={link.to}
                          ref={anchorRef}
                          onClick={handleLinkClick}
                          className={styles.navLink}
                          aria-haspopup="menu"
                          aria-expanded={isFlyoutOpen}
                        >
                          {link.label}
                        </Link>
                      </li>
                    )
                  }

                  return (
                    <li key={link.to}>
                      <Link to={link.to} className={styles.navLink}>
                        {link.label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ))}
          </nav>
        </div>
        <p className={styles.copyright}>SkillSwap — {year}</p>
        <SkillsFlyout
          isOpen={isFlyoutOpen}
          onClose={() => setIsFlyoutOpen(false)}
          anchorRef={anchorRef}
          placement="above-footer"
        />
      </div>
    </footer>
  )
}

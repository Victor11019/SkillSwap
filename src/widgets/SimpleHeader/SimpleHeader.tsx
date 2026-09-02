import { Logo } from '@/shared/ui/Logo'
import styles from './SimpleHeader.module.css'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'

export const SimpleHeader = () => {

  const navigate = useNavigate()

  const handleClose = () => {
    navigate(ROUTES.HOME)
  }

  return (
    <div className={styles.topBar}>
      <Link to={ROUTES.HOME} className={styles.logoLink}>
        <Logo />
      </Link>
      <button className={styles.closeButton} onClick={handleClose} aria-label="Закрыть">
        Закрыть ✕
      </button>
    </div>
  )
}

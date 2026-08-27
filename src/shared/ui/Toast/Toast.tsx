import { useEffect } from 'react'
import styles from './Toast.module.css'

type ToastProps = {
  message: string
  onClose: () => void
  // сколько показываем на экране, прежде чем закрыть сами
  duration?: number
}

// Простое моковое уведомление ("toast") — на проекте пока нет ни одного,
// ближайшее по смыслу (entities/notification) это персистентный центр
// уведомлений под колокольчиком, а не мгновенный тост на экране, так что
// это не переиспользование, а новый минимальный компонент
export function Toast({ message, onClose, duration = 3000 }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [onClose, duration])

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      {message}
    </div>
  )
}

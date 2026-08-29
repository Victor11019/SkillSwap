import { useRef, useState, RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
} from '@/entities/notification/model/notifications'
import { ROUTES } from '@/shared/lib/constants'
import { formatDate } from '@/shared/lib/helpers'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'
import styles from './NotificationsPanel.module.css'

type NotificationsTab = 'new' | 'viewed'

interface NotificationsPanelProps {
  isOpen: boolean
  onClose: () => void
  anchorRef: RefObject<HTMLButtonElement>
  userId: string
}

function formatNotificationDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

  if (isSameDay(date, now)) return 'сегодня'

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (isSameDay(date, yesterday)) return 'вчера'

  return formatDate(dateString)
}

export const NotificationsPanel = ({ isOpen, onClose, anchorRef, userId }: NotificationsPanelProps) => {
  const navigate = useNavigate()
  const panelRef = useRef<HTMLDivElement>(null)
  const [activeTab, setActiveTab] = useState<NotificationsTab>('new')
  const [, forceRefresh] = useState(0)

  useOutsideClickClose({ isOpen, rootRef: panelRef, onChange: onClose, anchorRef })

  if (!isOpen) return null

  const notifications = getNotifications(userId)

  const byDateDesc = (a: { createdAt: string }, b: { createdAt: string }) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()

  const newNotifications = notifications.filter((n) => !n.read).sort(byDateDesc)
  const viewedNotifications = notifications.filter((n) => n.read).sort(byDateDesc)
  const activeNotifications = activeTab === 'new' ? newNotifications : viewedNotifications

  const handleMarkAllAsRead = () => {
    markAllAsRead(userId)
    forceRefresh((key) => key + 1)
  }

  const handleGoTo = (notificationId: string) => {
    markAsRead(notificationId)
    forceRefresh((key) => key + 1)
    onClose()
    navigate(ROUTES.PROFILE)
  }

  return (
    <div ref={panelRef} className={styles.panel} role="dialog" aria-label="Уведомления">
      <div className={styles.header}>
        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'new'}
            className={`${styles.tab} ${activeTab === 'new' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('new')}
          >
            Новые
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'viewed'}
            className={`${styles.tab} ${activeTab === 'viewed' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('viewed')}
          >
            Просмотренные
          </button>
        </div>

        {activeTab === 'new' && newNotifications.length > 0 && (
          <button type="button" className={styles.markAllButton} onClick={handleMarkAllAsRead}>
            Прочитать все
          </button>
        )}
      </div>

      <ul className={styles.list}>
        {activeNotifications.length === 0 ? (
          <li className={styles.empty}>
            {activeTab === 'new' ? 'Новых уведомлений нет' : 'Просмотренных уведомлений нет'}
          </li>
        ) : (
          activeNotifications.map((notification) => (
            <li key={notification.id} className={styles.card}>
              <p className={styles.text}>{notification.text}</p>
              <div className={styles.cardFooter}>
                <button type="button" className={styles.goButton} onClick={() => handleGoTo(notification.id)}>
                  Перейти
                </button>
                <span className={styles.date}>{formatNotificationDate(notification.createdAt)}</span>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

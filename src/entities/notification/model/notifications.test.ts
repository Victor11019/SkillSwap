import { describe, it, expect, beforeEach } from 'vitest'
import { createNotification, markAsRead, markAllAsRead, getUnreadCount, getNotifications } from './notifications'

describe('notifications', () => {
  beforeEach(() => localStorage.clear())

  it('createNotification создаёт непрочитанное уведомление', () => {
    const notifications = createNotification('user-1', 'Николай принял ваш обмен', 'request-1')
    expect(notifications).toHaveLength(1)
    expect(notifications[0]).toMatchObject({
      userId: 'user-1',
      text: 'Николай принял ваш обмен',
      relatedId: 'request-1',
      read: false,
    })
  })

  it('createNotification по умолчанию создаёт уведомление без relatedId', () => {
    const [created] = createNotification('user-1', 'Просто текст')
    expect(created.relatedId).toBeNull()
  })

  it('markAsRead помечает только указанное уведомление прочитанным', () => {
    const [first] = createNotification('user-1', 'Первое')
    createNotification('user-1', 'Второе')
    const notifications = markAsRead(first.id)
    const updatedFirst = notifications.find((n) => n.id === first.id)
    const untouchedSecond = notifications.find((n) => n.id !== first.id)
    expect(updatedFirst?.read).toBe(true)
    expect(untouchedSecond?.read).toBe(false)
  })

  it('markAllAsRead помечает прочитанными только уведомления указанного пользователя', () => {
    createNotification('user-1', 'Для user-1')
    createNotification('user-1', 'Тоже для user-1')
    createNotification('user-2', 'Для user-2')

    const notifications = markAllAsRead('user-1')

    expect(getNotifications('user-1').every((n) => n.read)).toBe(true)
    expect(notifications.find((n) => n.userId === 'user-2')?.read).toBe(false)
  })

  it('getUnreadCount считает только непрочитанные уведомления пользователя', () => {
    const [toRead] = createNotification('user-1', 'Первое')
    createNotification('user-1', 'Второе')
    createNotification('user-2', 'Чужое')

    expect(getUnreadCount('user-1')).toBe(2)
    markAsRead(toRead.id)
    expect(getUnreadCount('user-1')).toBe(1)
  })

  it('getNotifications возвращает только уведомления указанного пользователя', () => {
    createNotification('user-1', 'Для user-1')
    createNotification('user-2', 'Для user-2')
    expect(getNotifications('user-1')).toHaveLength(1)
  })
})

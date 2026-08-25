import type { Notification } from './types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { generateId } from '@/shared/lib/helpers'

function readNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS)
    return raw ? (JSON.parse(raw) as Notification[]) : []
  } catch {
    return []
  }
}

function writeNotifications(notifications: Notification[]): void {
  localStorage.setItem(LOCAL_STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications))
}

export function getNotifications(userId: string): Notification[] {
  return readNotifications().filter((notification) => notification.userId === userId)
}

export function createNotification(userId: string, text: string, relatedId: string | null = null): Notification[] {
  const notification: Notification = {
    id: generateId(),
    userId,
    text,
    read: false,
    createdAt: new Date().toISOString(),
    relatedId,
  }
  const notifications = [...readNotifications(), notification]
  writeNotifications(notifications)
  return notifications
}

export function markAsRead(id: string): Notification[] {
  const notifications = readNotifications().map((notification) =>
    notification.id === id ? { ...notification, read: true } : notification
  )
  writeNotifications(notifications)
  return notifications
}

export function markAllAsRead(userId: string): Notification[] {
  const notifications = readNotifications().map((notification) =>
    notification.userId === userId ? { ...notification, read: true } : notification
  )
  writeNotifications(notifications)
  return notifications
}

export function getUnreadCount(userId: string): number {
  return getNotifications(userId).filter((notification) => !notification.read).length
}

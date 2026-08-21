export interface Notification {
  id: string
  userId: string
  text: string
  read: boolean
  createdAt: string
  relatedId: string | null
}

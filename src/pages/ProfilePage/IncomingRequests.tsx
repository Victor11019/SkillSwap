import { useEffect, useState } from 'react'
import { fetchSkillById } from '@/api/skills'
import { fetchUserById } from '@/api/users'
import { getIncomingRequests, updateRequestStatus } from '@/entities/request/model/requests'
import type { SwapRequest } from '@/entities/request/model/types'
import { createNotification } from '@/entities/notification/model/notifications'
import type { User } from '@/entities/user/model/types'
import { Button } from '@/shared/ui/Button'
import { Toast } from '@/shared/ui/Toast'
import styles from './IncomingRequests.module.css'

type EnrichedRequest = SwapRequest & {
  skillTitle: string
  fromUserName: string
}

type IncomingRequestsProps = {
  user: User
}

const STATUS_LABELS: Record<SwapRequest['status'], string> = {
  pending: 'Ожидает решения',
  accepted: 'Принята',
  inProgress: 'В процессе',
  rejected: 'Отклонена',
  done: 'Завершена',
}

export function IncomingRequests({ user }: IncomingRequestsProps) {
  const [requests, setRequests] = useState<EnrichedRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    const incoming = getIncomingRequests(user.id)

    Promise.all(
      incoming.map(async (request) => {
        const [skill, fromUser] = await Promise.all([
          fetchSkillById(request.skillId),
          fetchUserById(request.fromUserId),
        ])
        return {
          ...request,
          skillTitle: skill?.title ?? 'Навык удалён',
          fromUserName: fromUser?.name ?? 'Пользователь удалён',
        }
      })
    )
      .then(setRequests)
      .finally(() => setIsLoading(false))
  }, [user.id])

  const handleDecision = (request: EnrichedRequest, status: 'inProgress' | 'rejected') => {
    updateRequestStatus(request.id, status)
    setRequests((prev) => prev.map((r) => (r.id === request.id ? { ...r, status } : r)))

    const decisionText = status === 'inProgress' ? 'принял(а)' : 'отклонил(а)'
    createNotification(
      request.fromUserId,
      `${user.name} ${decisionText} вашу заявку на «${request.skillTitle}»`,
      request.id
    )
    setToastMessage(status === 'inProgress' ? 'Заявка принята' : 'Заявка отклонена')
  }

  if (isLoading) return <p>Загрузка...</p>
  if (requests.length === 0) return <p className={styles.empty}>Входящих заявок пока нет</p>

  return (
    <>
      <ul className={styles.list}>
        {requests.map((request) => (
          <li key={request.id} className={styles.item}>
            <div className={styles.info}>
              <p className={styles.skillTitle}>{request.skillTitle}</p>
              <p className={styles.fromUser}>От: {request.fromUserName}</p>
            </div>

            {request.status === 'pending' ? (
              <div className={styles.actions}>
                <Button variant="primary" onClick={() => handleDecision(request, 'inProgress')}>
                  Принять
                </Button>
                <Button variant="secondary" onClick={() => handleDecision(request, 'rejected')}>
                  Отклонить
                </Button>
              </div>
            ) : (
              <span className={styles.status}>{STATUS_LABELS[request.status]}</span>
            )}
          </li>
        ))}
      </ul>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </>
  )
}

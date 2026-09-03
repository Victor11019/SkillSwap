import { useEffect, useState } from 'react'
import { fetchSkillById } from '@/api/skills'
import { fetchUserById } from '@/api/users'
import {
  getRequests,
  getOutgoingRequests,
  updateRequestStatus,
} from '@/entities/request/model/requests'
import { Button } from '@/shared/ui/Button'
import { Toast } from '@/shared/ui/Toast'
import { createNotification } from '@/entities/notification/model/notifications'
import type { User } from '@/entities/user/model/types'
import type { SwapRequest } from '@/entities/request/model/types'
import { generateIcsFile } from '@/shared/lib/generateIcsFile'
import { downloadFile } from '@/shared/lib/downloadFile'

type EnrichedRequest = SwapRequest & {
  skillTitle: string
  otherUserName: string
}

type MyExchangesProps = {
  user: User
}

const STATUS_LABELS: Record<SwapRequest['status'], string> = {
  pending: 'Ожидает решения',
  accepted: 'Принята',
  inProgress: 'В процессе',
  rejected: 'Отклонена',
  done: 'Завершена',
}

export function MyExchanges({ user }: MyExchangesProps) {
  const [outgoingRequests, setOutgoingRequests] = useState<EnrichedRequest[]>([])
  const [activeExchanges, setActiveExchanges] = useState<EnrichedRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  useEffect(() => {
    const outgoing = getOutgoingRequests(user.id)

    const active = getRequests().filter(
      (request) =>
        request.status === 'inProgress' &&
        (request.fromUserId === user.id || request.toUserId === user.id),
    )

    const enrichedRequest = async (request: SwapRequest): Promise<EnrichedRequest> => {
      const otherUserId = request.fromUserId === user.id ? request.toUserId : request.fromUserId

      const [skill, otherUser] = await Promise.all([
        fetchSkillById(request.skillId),
        fetchUserById(otherUserId),
      ])

      return {
        ...request,
        skillTitle: skill?.title ?? 'Навык удален',
        otherUserName: otherUser?.name ?? 'Пользователь удален',
      }
    }

    Promise.all([
      Promise.all(outgoing.map(enrichedRequest)),
      Promise.all(active.map(enrichedRequest)),
    ])
      .then(([enrichedOutgoing, enrichedActive]) => {
        setOutgoingRequests(enrichedOutgoing)
        setActiveExchanges(enrichedActive)
      })
      .finally(() => setIsLoading(false))
  }, [user.id])

  function handleAddToCalendar(request: EnrichedRequest) {
    if (!request.completedAt) return

    const ics = generateIcsFile({
      completedAt: request.completedAt,
      participantOneName: user.name,
      participantTwoName: request.otherUserName,
    })

    downloadFile(ics, `exchange-${request.id}.ics`, 'text/calendar;charset=utf-8')
  }

  const handleFinish = (request: EnrichedRequest) => {
    const updatedRequests = updateRequestStatus(request.id, 'done')
    const updatedRequest = updatedRequests.find((item) => item.id === request.id)

    setActiveExchanges((prev) => prev.filter((item) => item.id !== request.id))

    if (updatedRequest) {
      setOutgoingRequests((prev) =>
        prev.map((item) =>
          item.id === request.id
            ? {
                ...item,
                ...updatedRequest,
              }
            : item,
        ),
      )
    }
    const otherUserId = request.fromUserId === user.id ? request.toUserId : request.fromUserId

    createNotification(
      otherUserId,
      `${user.name} завершил(а) обмен «${request.skillTitle}»`,
      request.id,
    )

    setToastMessage('Обмен завершён')
  }
  if (isLoading) {
    return <p>Загрузка...</p>
  }
  return (
    <>
      <h2>Исходящие заявки</h2>

      {outgoingRequests.length === 0 && <p>Исходящих заявок нет</p>}
      {outgoingRequests.map((request) => (
        <div key={request.id}>
          <p>{request.skillTitle}</p>
          <p>{request.otherUserName}</p>
          <p>{STATUS_LABELS[request.status]}</p>
        </div>
      ))}

      <h2>Активные обмены</h2>

      {activeExchanges.length === 0 && <p>Активных обменов нет</p>}
      {activeExchanges.map((request) => (
        <div key={request.id}>
          <p>{request.skillTitle}</p>
          <p>{request.otherUserName}</p>
          <Button variant="primary" onClick={() => handleFinish(request)}>
            Завершить
          </Button>
        </div>
      ))}

      <h2>Завершённые обмены</h2>
      {outgoingRequests.filter((r) => r.status === 'done').length === 0 && (
        <p>Завершённых обменов нет</p>
      )}
      {outgoingRequests
        .filter((request) => request.status === 'done')
        .map((request) => (
          <div key={request.id}>
            <p>{request.skillTitle}</p>
            <p>{request.otherUserName}</p>
            <Button variant="secondary" onClick={() => handleAddToCalendar(request)}>
              Добавить в календарь
            </Button>
          </div>
        ))}

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </>
  )
}

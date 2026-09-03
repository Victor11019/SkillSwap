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

    // inProgress - для кнопки "Завершить" (в любом направлении). done + toUserId===user.id -
    // отдельно, потому что готовые исходящие уже видны в outgoingRequests (там все статусы),
    // а вот завершённые заявки, где текущий пользователь получатель, больше нигде не показаны
    const active = getRequests().filter((request) => {
      const involvesUser = request.fromUserId === user.id || request.toUserId === user.id
      if (!involvesUser) return false
      if (request.status === 'inProgress') return true
      return request.status === 'done' && request.toUserId === user.id
    })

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
      requestId: request.id,
      completedAt: request.completedAt,
      participantOneName: user.name,
      participantTwoName: request.otherUserName,
    })

    downloadFile(ics, `exchange-${request.id}.ics`, 'text/calendar;charset=utf-8')
  }

  const handleFinish = (request: EnrichedRequest) => {
    const updatedRequests = updateRequestStatus(request.id, 'done')
    const updatedRequest = updatedRequests.find((item) => item.id === request.id)

    if (!updatedRequest) return

    const isSender = request.fromUserId === user.id

    // отправитель уже видит статус в "Исходящих заявках" (там показываются все статусы,
    // не только активные) - карточку из "Активных обменов" можно просто убрать.
    // получателю статус больше нигде не показан, поэтому его карточка остаётся здесь же,
    // просто с обновлённым статусом и кнопкой (см. фильтр в useEffect выше)
    if (isSender) {
      setActiveExchanges((prev) => prev.filter((item) => item.id !== request.id))
    } else {
      setActiveExchanges((prev) =>
        prev.map((item) => (item.id === request.id ? { ...item, ...updatedRequest } : item)),
      )
    }

    setOutgoingRequests((prev) =>
      prev.map((item) => (item.id === request.id ? { ...item, ...updatedRequest } : item)),
    )

    const otherUserId = isSender ? request.toUserId : request.fromUserId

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
          {request.status === 'done' && (
            <Button variant="secondary" onClick={() => handleAddToCalendar(request)}>
              Добавить в календарь
            </Button>
          )}
        </div>
      ))}

      <h2>Активные обмены</h2>

      {activeExchanges.length === 0 && <p>Активных обменов нет</p>}
      {activeExchanges.map((request) => (
        <div key={request.id}>
          <p>{request.skillTitle}</p>
          <p>{request.otherUserName}</p>
          {request.status === 'inProgress' ? (
            <Button variant="primary" onClick={() => handleFinish(request)}>
              Завершить
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => handleAddToCalendar(request)}>
              Добавить в календарь
            </Button>
          )}
        </div>
      ))}

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </>
  )
}

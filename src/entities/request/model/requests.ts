import type { SwapRequest, RequestStatus } from './types'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { generateId } from '@/shared/lib/helpers'

function readRequests(): SwapRequest[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEYS.REQUESTS)
    return raw ? (JSON.parse(raw) as SwapRequest[]) : []
  } catch {
    return []
  }
}

function writeRequests(requests: SwapRequest[]): void {
  localStorage.setItem(LOCAL_STORAGE_KEYS.REQUESTS, JSON.stringify(requests))
}

/** Возвращает все заявки из localStorage */
export function getRequests(): SwapRequest[] {
  return readRequests()
}

/** Создаёт новую заявку на обмен со статусом 'pending' */
export function createRequest(skillId: string, fromUserId: string, toUserId: string): SwapRequest[] {
  const now = new Date().toISOString()
  const request: SwapRequest = {
    id: generateId(),
    skillId,
    fromUserId,
    toUserId,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
    completedAt: null,
  }
  const requests = [...readRequests(), request]
  writeRequests(requests)
  return requests
}

/** Меняет статус заявки; при переходе в 'done' фиксирует дату завершения */
export function updateRequestStatus(id: string, status: RequestStatus): SwapRequest[] {
  const now = new Date().toISOString()
  const requests = readRequests().map((request) =>
    request.id === id
      ? { ...request, status, updatedAt: now, completedAt: status === 'done' ? now : request.completedAt }
      : request
  )
  writeRequests(requests)
  return requests
}

/** Есть ли уже заявка от пользователя на этот навык (защита от дубликата, #89) */
export function hasRequest(skillId: string, fromUserId: string): boolean {
  return readRequests().some((request) => request.skillId === skillId && request.fromUserId === fromUserId)
}

/** Заявки, которые пользователю прислали (вкладка «Входящие» / Inbox) */
export function getIncomingRequests(userId: string): SwapRequest[] {
  return readRequests().filter((request) => request.toUserId === userId)
}

/** Заявки, которые пользователь отправил сам (вкладка «Исходящие» / Outbox) */
export function getOutgoingRequests(userId: string): SwapRequest[] {
  return readRequests().filter((request) => request.fromUserId === userId)
}

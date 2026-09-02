import { describe, it, expect, beforeEach } from 'vitest'
import {
  createRequest,
  updateRequestStatus,
  getIncomingRequests,
  getOutgoingRequests,
  getRequests,
  hasRequest,
} from './requests'

describe('requests', () => {
  beforeEach(() => localStorage.clear())

  it('createRequest создаёт заявку со статусом pending', () => {
    const requests = createRequest('skill-1', 'user-1', 'user-2')
    expect(requests).toHaveLength(1)
    expect(requests[0]).toMatchObject({
      skillId: 'skill-1',
      fromUserId: 'user-1',
      toUserId: 'user-2',
      status: 'pending',
      completedAt: null,
    })
  })

  it('updateRequestStatus меняет статус и не трогает completedAt, если статус не done', () => {
    const [created] = createRequest('skill-1', 'user-1', 'user-2')
    const requests = updateRequestStatus(created.id, 'accepted')
    expect(requests[0].status).toBe('accepted')
    expect(requests[0].completedAt).toBeNull()
  })

  it('updateRequestStatus фиксирует completedAt при переходе в done', () => {
    const [created] = createRequest('skill-1', 'user-1', 'user-2')
    const requests = updateRequestStatus(created.id, 'done')
    expect(requests[0].status).toBe('done')
    expect(requests[0].completedAt).not.toBeNull()
  })

  it('getIncomingRequests возвращает заявки, адресованные пользователю', () => {
    createRequest('skill-1', 'user-1', 'user-2')
    createRequest('skill-2', 'user-3', 'user-2')
    createRequest('skill-3', 'user-2', 'user-4')
    expect(getIncomingRequests('user-2')).toHaveLength(2)
  })

  it('getOutgoingRequests возвращает заявки, отправленные пользователем', () => {
    createRequest('skill-1', 'user-1', 'user-2')
    createRequest('skill-2', 'user-1', 'user-3')
    expect(getOutgoingRequests('user-1')).toHaveLength(2)
  })

  it('getRequests читает то же, что видно после createRequest', () => {
    createRequest('skill-1', 'user-1', 'user-2')
    expect(getRequests()).toHaveLength(1)
  })

  it('hasRequest находит существующую заявку от пользователя на этот навык', () => {
    createRequest('skill-1', 'user-1', 'user-2')
    expect(hasRequest('skill-1', 'user-1')).toBe(true)
  })

  it('hasRequest не путает заявки от других пользователей или на другие навыки', () => {
    createRequest('skill-1', 'user-1', 'user-2')
    expect(hasRequest('skill-2', 'user-1')).toBe(false)
    expect(hasRequest('skill-1', 'user-3')).toBe(false)
  })
})

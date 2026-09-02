import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  AUTH_CHANGED_EVENT,
  MOCK_CURRENT_USER_ID,
  clearAuthUser,
  ensureMockAuthUser,
  getAuthUser,
  isRealAuth,
  saveAuthUser,
} from './authUtils'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

describe('authUtils', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('getAuthUser возвращает null, если пользователь ещё не сохранён', () => {
    expect(getAuthUser()).toBeNull()
  })

  it('saveAuthUser сохраняет пользователя с мок-токеном и включает isRealAuth', () => {
    const authUser = saveAuthUser({ id: 'user-5', name: 'Аня', email: 'anya@test.ru' })

    expect(authUser.token).toBe('mock_token_user-5')
    expect(getAuthUser()).toEqual(authUser)
    expect(isRealAuth()).toBe(true)
  })

  it('saveAuthUser бросает событие AUTH_CHANGED_EVENT', () => {
    const listener = vi.fn()
    window.addEventListener(AUTH_CHANGED_EVENT, listener)

    saveAuthUser({ id: 'user-5', name: 'Аня', email: 'anya@test.ru' })

    expect(listener).toHaveBeenCalledOnce()
    window.removeEventListener(AUTH_CHANGED_EVENT, listener)
  })

  it('clearAuthUser удаляет пользователя и флаг реального входа', () => {
    saveAuthUser({ id: 'user-5', name: 'Аня', email: 'anya@test.ru' })
    clearAuthUser()

    expect(getAuthUser()).toBeNull()
    expect(isRealAuth()).toBe(false)
  })

  it('clearAuthUser тоже бросает событие AUTH_CHANGED_EVENT', () => {
    const listener = vi.fn()
    window.addEventListener(AUTH_CHANGED_EVENT, listener)

    clearAuthUser()

    expect(listener).toHaveBeenCalledOnce()
    window.removeEventListener(AUTH_CHANGED_EVENT, listener)
  })

  it('ensureMockAuthUser возвращает существующего пользователя, если он уже есть', () => {
    const realUser = saveAuthUser({ id: 'user-5', name: 'Аня', email: 'anya@test.ru' })
    const result = ensureMockAuthUser()

    expect(result).toEqual(realUser)
  })

  it('ensureMockAuthUser создаёт мок-гостя, если пользователя ещё нет, и не включает isRealAuth', () => {
    const result = ensureMockAuthUser()

    expect(result.id).toBe(MOCK_CURRENT_USER_ID)
    expect(result.name).toBe('Гость')
    expect(getAuthUser()).toEqual(result)
    expect(isRealAuth()).toBe(false)
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REAL_AUTH)).toBeNull()
  })
})

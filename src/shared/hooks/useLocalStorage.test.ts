import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useLocalStorage } from './useLocalStorage'

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('возвращает initialValue, если в localStorage ничего нет', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'))
    expect(result.current[0]).toBe('default')
  })

  it('подхватывает уже сохранённое значение из localStorage', () => {
    localStorage.setItem('test-key', JSON.stringify('сохранённое'))
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'))
    expect(result.current[0]).toBe('сохранённое')
  })

  it('setValue обновляет и state, и localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'))

    act(() => {
      result.current[1]('новое значение')
    })

    expect(result.current[0]).toBe('новое значение')
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('новое значение'))
  })

  it('работает с объектами, а не только со строками', () => {
    const { result } = renderHook(() => useLocalStorage('obj-key', { count: 0 }))

    act(() => {
      result.current[1]({ count: 5 })
    })

    expect(result.current[0]).toEqual({ count: 5 })
    expect(JSON.parse(localStorage.getItem('obj-key')!)).toEqual({ count: 5 })
  })

  it('возвращает initialValue, если в localStorage лежит не-JSON', () => {
    localStorage.setItem('broken-key', 'не json {{{')
    const { result } = renderHook(() => useLocalStorage('broken-key', 'default'))
    expect(result.current[0]).toBe('default')
  })

  it('не падает, если localStorage.setItem бросает исключение', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { result } = renderHook(() => useLocalStorage('test-key', 'default'))

    expect(() => {
      act(() => {
        result.current[1]('новое значение')
      })
    }).not.toThrow()

    expect(consoleErrorSpy).toHaveBeenCalled()

    setItemSpy.mockRestore()
    consoleErrorSpy.mockRestore()
  })
})

import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDebounce } from './useDebounce'

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('сразу возвращает исходное значение при первом рендере', () => {
    const { result } = renderHook(() => useDebounce('первое', 300))
    expect(result.current).toBe('первое')
  })

  it('не обновляет значение раньше истечения задержки', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'первое' },
    })

    rerender({ value: 'второе' })
    act(() => {
      vi.advanceTimersByTime(299)
    })

    expect(result.current).toBe('первое')
  })

  it('обновляет значение после истечения задержки', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'первое' },
    })

    rerender({ value: 'второе' })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('второе')
  })

  it('сбрасывает таймер при повторном изменении значения до истечения задержки', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 300), {
      initialProps: { value: 'первое' },
    })

    rerender({ value: 'второе' })
    act(() => {
      vi.advanceTimersByTime(200)
    })
    rerender({ value: 'третье' })
    act(() => {
      vi.advanceTimersByTime(200)
    })

    // с момента последнего изменения прошло только 200мс из 300 — значение ещё старое
    expect(result.current).toBe('первое')

    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(result.current).toBe('третье')
  })

  it('использует задержку по умолчанию 300мс, если delay не передан', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value), {
      initialProps: { value: 'первое' },
    })

    rerender({ value: 'второе' })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(result.current).toBe('второе')
  })
})

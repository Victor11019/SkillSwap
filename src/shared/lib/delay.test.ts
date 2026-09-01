import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { delay } from './delay'

describe('delay', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('резолвится через указанное количество миллисекунд', async () => {
    const spy = vi.fn()
    delay(500).then(spy)

    await vi.advanceTimersByTimeAsync(499)
    expect(spy).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(1)
    expect(spy).toHaveBeenCalledOnce()
  })

  it('использует задержку по умолчанию 400мс, если ms не передан', async () => {
    const spy = vi.fn()
    delay().then(spy)

    await vi.advanceTimersByTimeAsync(400)
    expect(spy).toHaveBeenCalledOnce()
  })
})

import { fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useOutsideClickClose } from './useOutsideClickClose'

function makeRef<T extends HTMLElement>(element: T) {
  return { current: element }
}

describe('useOutsideClickClose', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('не подписывается на клики, пока isOpen === false', () => {
    const root = document.body.appendChild(document.createElement('div'))
    const outside = document.body.appendChild(document.createElement('div'))
    const onChange = vi.fn()

    renderHook(() => useOutsideClickClose({ isOpen: false, rootRef: makeRef(root), onChange }))
    fireEvent.mouseDown(outside)

    expect(onChange).not.toHaveBeenCalled()
  })

  it('не закрывает панель по клику внутри rootRef', () => {
    const root = document.body.appendChild(document.createElement('div'))
    const inner = root.appendChild(document.createElement('span'))
    const onChange = vi.fn()

    renderHook(() => useOutsideClickClose({ isOpen: true, rootRef: makeRef(root), onChange }))
    fireEvent.mouseDown(inner)

    expect(onChange).not.toHaveBeenCalled()
  })

  it('закрывает панель по клику вне rootRef и вне anchorRef', () => {
    const root = document.body.appendChild(document.createElement('div'))
    const outside = document.body.appendChild(document.createElement('div'))
    const onChange = vi.fn()

    renderHook(() => useOutsideClickClose({ isOpen: true, rootRef: makeRef(root), onChange }))
    fireEvent.mouseDown(outside)

    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('не закрывает панель по клику на anchorRef (кнопку-переключатель)', () => {
    const root = document.body.appendChild(document.createElement('div'))
    const anchor = document.body.appendChild(document.createElement('button'))
    const onChange = vi.fn()

    renderHook(() =>
      useOutsideClickClose({
        isOpen: true,
        rootRef: makeRef(root),
        anchorRef: makeRef(anchor),
        onChange,
      }),
    )
    fireEvent.mouseDown(anchor)

    expect(onChange).not.toHaveBeenCalled()
  })

  it('снимает обработчик клика, когда isOpen становится false', () => {
    const root = document.body.appendChild(document.createElement('div'))
    const outside = document.body.appendChild(document.createElement('div'))
    const onChange = vi.fn()

    const { rerender } = renderHook(
      ({ isOpen }) => useOutsideClickClose({ isOpen, rootRef: makeRef(root), onChange }),
      { initialProps: { isOpen: true } },
    )

    rerender({ isOpen: false })
    fireEvent.mouseDown(outside)

    expect(onChange).not.toHaveBeenCalled()
  })
})

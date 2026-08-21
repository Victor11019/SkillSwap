import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('рендерит label и реагирует на клик', async () => {
    const onChange = vi.fn()
    render(<Checkbox label="Согласен" onChange={onChange} />)

    const checkbox = screen.getByRole('checkbox', { name: 'Согласен' })
    expect(checkbox).not.toBeChecked()

    await userEvent.click(checkbox)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('выставляет indeterminate через DOM-свойство, а не атрибут', () => {
    render(<Checkbox label="Категория" indeterminate />)
    const checkbox = screen.getByRole('checkbox', { name: 'Категория' })
    expect((checkbox as HTMLInputElement).indeterminate).toBe(true)
  })

  it('level добавляет отступ для вложенности дерева категорий', () => {
    render(<Checkbox label="Подкатегория" level={1} />)
    const wrapper = screen.getByText('Подкатегория').closest('label')
    expect(wrapper).toHaveStyle({ paddingLeft: '20px' })
  })

  it('disabled блокирует клик', async () => {
    const onChange = vi.fn()
    render(<Checkbox label="Недоступно" disabled onChange={onChange} />)
    await userEvent.click(screen.getByRole('checkbox', { name: 'Недоступно' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})

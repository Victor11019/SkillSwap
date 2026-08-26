import { configureStore } from '@reduxjs/toolkit'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { describe, expect, it } from 'vitest'
import filtersReducer from './FiltersSlice'
import { CategoryFilter } from './CategoryFilter'
import { FiltersHeader } from './FiltersHeader'
import { TypeFilter } from './TypeFilter'

function renderFilters() {
  const store = configureStore({ reducer: { filters: filtersReducer } })

  render(
    <Provider store={store}>
      <FiltersHeader />
      <TypeFilter />
      <CategoryFilter />
    </Provider>,
  )

  return store
}

// «Иностранные языки» — 7 подкатегорий, см. shared/lib/categories.ts
const LANGUAGES = 'Иностранные языки'
const LANGUAGES_SUBCOUNT = 7

describe('Filters: тип навыка и категории', () => {
  it('без активных фильтров нет ни счётчика, ни кнопки «Сбросить»', () => {
    renderFilters()

    expect(screen.getByRole('heading', { name: 'Фильтры' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Сбросить/ })).not.toBeInTheDocument()
  })

  it('раскрывает подкатегории по клику на категорию', async () => {
    renderFilters()

    expect(screen.queryByRole('checkbox', { name: 'Английский' })).not.toBeInTheDocument()

    const toggle = screen.getByRole('button', { name: LANGUAGES })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('checkbox', { name: 'Английский' })).toBeInTheDocument()
  })

  it('считает радио и чекбоксы вместе: тип + выбранные подкатегории', async () => {
    renderFilters()

    await userEvent.click(screen.getByRole('radio', { name: 'Хочу научиться' }))
    expect(screen.getByRole('heading', { name: 'Фильтры (1)' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: LANGUAGES }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Английский' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Немецкий' }))

    expect(screen.getByRole('heading', { name: 'Фильтры (3)' })).toBeInTheDocument()
  })

  it('«Всё» — значение по умолчанию и в счётчик не попадает', async () => {
    renderFilters()

    await userEvent.click(screen.getByRole('radio', { name: 'Могу научить' }))
    expect(screen.getByRole('heading', { name: 'Фильтры (1)' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Всё' }))
    expect(screen.getByRole('heading', { name: 'Фильтры' })).toBeInTheDocument()
  })

  it('родитель уходит в indeterminate при частичном выборе и выбирает всю группу по клику', async () => {
    const store = renderFilters()

    await userEvent.click(screen.getByRole('button', { name: LANGUAGES }))
    const parent = screen.getByRole('checkbox', { name: LANGUAGES }) as HTMLInputElement

    await userEvent.click(screen.getByRole('checkbox', { name: 'Английский' }))
    expect(parent.indeterminate).toBe(true)
    expect(parent).not.toBeChecked()

    // из частичного состояния — добираем оставшиеся, а не снимаем выбранную
    await userEvent.click(parent)
    expect(parent.indeterminate).toBe(false)
    expect(parent).toBeChecked()
    expect(store.getState().filters.categoryFilter).toHaveLength(LANGUAGES_SUBCOUNT)

    // повторный клик снимает всю группу
    await userEvent.click(parent)
    expect(parent).not.toBeChecked()
    expect(store.getState().filters.categoryFilter).toHaveLength(0)
  })

  it('«Сбросить» обнуляет тип и категории', async () => {
    const store = renderFilters()

    await userEvent.click(screen.getByRole('radio', { name: 'Хочу научиться' }))
    await userEvent.click(screen.getByRole('button', { name: LANGUAGES }))
    await userEvent.click(screen.getByRole('checkbox', { name: LANGUAGES }))

    expect(
      screen.getByRole('heading', { name: `Фильтры (${LANGUAGES_SUBCOUNT + 1})` }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Сбросить/ }))

    expect(screen.getByRole('heading', { name: 'Фильтры' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Сбросить/ })).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Всё' })).toBeChecked()
    expect(store.getState().filters.categoryFilter).toEqual([])

    // подкатегории остались раскрытыми, но ни один чекбокс дерева больше не выбран
    expect(screen.getByRole('checkbox', { name: 'Английский' })).not.toBeChecked()
    expect(screen.queryAllByRole('checkbox', { checked: true })).toHaveLength(0)
  })
})

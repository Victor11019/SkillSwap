import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { NotificationsPanel } from './NotificationsPanel'
import { createNotification } from '@/entities/notification/model/notifications'

function renderPanel(props: Partial<React.ComponentProps<typeof NotificationsPanel>> = {}) {
  return render(
    <MemoryRouter>
      <NotificationsPanel
        isOpen
        onClose={vi.fn()}
        anchorRef={{ current: null }}
        userId="user-1"
        {...props}
      />
    </MemoryRouter>
  )
}

describe('NotificationsPanel', () => {
  beforeEach(() => localStorage.clear())

  it('ничего не рендерит, если isOpen=false', () => {
    const { container } = renderPanel({ isOpen: false })
    expect(container).toBeEmptyDOMElement()
  })

  it('на вкладке «Новые» по умолчанию видны непрочитанные уведомления пользователя', () => {
    createNotification('user-1', 'Николай принял ваш обмен')
    createNotification('user-2', 'Чужое уведомление')
    renderPanel()

    expect(screen.getByRole('tab', { name: 'Новые' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('Николай принял ваш обмен')).toBeInTheDocument()
    expect(screen.queryByText('Чужое уведомление')).not.toBeInTheDocument()
  })

  it('переключение на вкладку «Просмотренные» скрывает непрочитанные', async () => {
    createNotification('user-1', 'Новое уведомление')
    renderPanel()

    await userEvent.click(screen.getByRole('tab', { name: 'Просмотренные' }))

    expect(screen.queryByText('Новое уведомление')).not.toBeInTheDocument()
    expect(screen.getByText('Просмотренных уведомлений нет')).toBeInTheDocument()
  })

  it('клик «Перейти» помечает уведомление прочитанным и закрывает панель', async () => {
    createNotification('user-1', 'Татьяна предлагает вам обмен')
    const onClose = vi.fn()
    renderPanel({ onClose })

    await userEvent.click(screen.getByRole('button', { name: 'Перейти' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await userEvent.click(screen.getByRole('tab', { name: 'Просмотренные' }))
    expect(screen.getByText('Татьяна предлагает вам обмен')).toBeInTheDocument()
  })

  it('«Прочитать все» переносит все уведомления вкладки «Новые» в «Просмотренные»', async () => {
    createNotification('user-1', 'Первое')
    createNotification('user-1', 'Второе')
    renderPanel()

    await userEvent.click(screen.getByRole('button', { name: 'Прочитать все' }))

    expect(screen.getByText('Новых уведомлений нет')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('tab', { name: 'Просмотренные' }))
    expect(screen.getByText('Первое')).toBeInTheDocument()
    expect(screen.getByText('Второе')).toBeInTheDocument()
  })
})

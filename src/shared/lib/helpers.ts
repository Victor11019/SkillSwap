/** Форматирует дату в читаемый вид */
export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateString))
}

/** Обрезает строку до maxLength символов */
export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength).trimEnd() + '...'
}

/** Генерирует уникальный id */
export function generateId(): string {
  return crypto.randomUUID()
}

/**
 * Преобразует Date из DatePicker в строку 'YYYY-MM-DD' для birthDateSchema
 * (issue #63: DatePicker отдаёт Date, а react-hook-form + yup ждут строку).
 * Собираем строку из локальных year/month/day, а не через toISOString() —
 * toISOString() переводит в UTC и может сдвинуть дату на день в некоторых
 * часовых поясах, а для даты рождения такая ошибка недопустима.
 */
export function dateToBirthDateValue(date: Date | null): string {
  if (!date) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Обратное преобразование: строка 'YYYY-MM-DD' из формы → Date для DatePicker.
 * Собираем через локальный конструктор Date(year, month, day), а не
 * new Date(value) — по той же причине: избегаем UTC-сдвига на день.
 *
 * Пример подключения через react-hook-form Controller (пригодится в #56 и #57):
 *
 * <Controller
 *   name="birthDate"
 *   control={control}
 *   render={({ field }) => (
 *     <DatePicker
 *       value={birthDateValueToDate(field.value)}
 *       onChange={(date) => field.onChange(dateToBirthDateValue(date))}
 *       error={errors.birthDate?.message}
 *     />
 *   )}
 * />
 */
export function birthDateValueToDate(value: string): Date | null {
  if (!value) return null
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

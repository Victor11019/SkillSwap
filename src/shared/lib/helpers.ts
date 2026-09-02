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
 * Считает полный возраст на сегодня по дате рождения ('YYYY-MM-DD').
 * В отличие от приближённой проверки в birthDateSchema (там используется
 * среднее число дней в году — для ограничения 14+ точность до дня не нужна),
 * здесь возраст считается точно по календарю, для отображения в интерфейсе.
 */
export function getAge(birthDate: string): number {
  const birth = birthDateValueToDate(birthDate)
  if (!birth) return 0

  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const hadBirthdayThisYear =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate())

  if (!hadBirthdayThisYear) age -= 1
  return age
}

/**
 * Склоняет число лет под русскую грамматику: 21 год, 22 года, 25 лет.
 */
export function declineAge(age: number): string {
  const mod10 = age % 10
  const mod100 = age % 100

  if (mod100 >= 11 && mod100 <= 14) return `${age} лет`
  if (mod10 === 1) return `${age} год`
  if (mod10 >= 2 && mod10 <= 4) return `${age} года`
  return `${age} лет`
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

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

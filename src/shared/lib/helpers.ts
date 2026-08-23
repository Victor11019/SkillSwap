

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

/** Cклоняет возраст */
export function getYearWord(age: number): string {
  const lastTwoDigits = Math.abs(age) % 100
  const lastDigit = lastTwoDigits % 10

  if (lastTwoDigits > 10 && lastTwoDigits < 20) {
    return 'лет'
  }

  if (lastDigit > 1 && lastDigit < 5) {
    return 'года'
  }

  if (lastDigit === 1) {
    return 'год'
  }

  return 'лет'
}

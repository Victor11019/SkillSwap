import { describe, expect, it } from 'vitest'
import { dateToBirthDateValue, birthDateValueToDate } from './helpers'
import { birthDateSchema } from './validation'

describe('dateToBirthDateValue', () => {
  it('форматирует Date в YYYY-MM-DD', () => {
    expect(dateToBirthDateValue(new Date(2000, 0, 15))).toBe('2000-01-15')
  })

  it('возвращает пустую строку для null', () => {
    expect(dateToBirthDateValue(null)).toBe('')
  })
})

describe('birthDateValueToDate', () => {
  it('парсит YYYY-MM-DD обратно в Date', () => {
    const date = birthDateValueToDate('2000-01-15')
    expect(date?.getFullYear()).toBe(2000)
    expect(date?.getMonth()).toBe(0)
    expect(date?.getDate()).toBe(15)
  })

  it('возвращает null для пустой строки', () => {
    expect(birthDateValueToDate('')).toBeNull()
  })
})

describe('DatePicker → birthDateSchema (issue #63)', () => {
  it('значение из DatePicker проходит birthDateSchema без ошибок типов', async () => {
    const pickedDate = new Date(2000, 0, 15) // то, что реально отдаёт DatePicker
    const formValue = dateToBirthDateValue(pickedDate)
    await expect(birthDateSchema.validate(formValue)).resolves.toBe(formValue)
  })

  it('дата младше 14 лет отклоняется той же схемой', async () => {
    const tooYoung = new Date()
    tooYoung.setFullYear(tooYoung.getFullYear() - 10)
    const formValue = dateToBirthDateValue(tooYoung)
    await expect(birthDateSchema.validate(formValue)).rejects.toThrow(
      'Регистрация доступна с 14 лет'
    )
  })
})

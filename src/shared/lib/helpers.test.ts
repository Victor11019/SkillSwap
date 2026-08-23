import { describe, expect, it } from 'vitest'
import { dateToBirthDateValue, birthDateValueToDate, getAge, declineAge } from './helpers'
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

describe('getAge', () => {
  it('считает полный возраст по дате рождения', () => {
    const eighteenYearsAgo = new Date()
    eighteenYearsAgo.setFullYear(eighteenYearsAgo.getFullYear() - 18)
    const birthDate = dateToBirthDateValue(eighteenYearsAgo)
    expect(getAge(birthDate)).toBe(18)
  })

  it('не засчитывает год, если день рождения в этом году ещё не наступил', () => {
    const almostEighteen = new Date()
    almostEighteen.setFullYear(almostEighteen.getFullYear() - 18)
    almostEighteen.setDate(almostEighteen.getDate() + 5)
    const birthDate = dateToBirthDateValue(almostEighteen)
    expect(getAge(birthDate)).toBe(17)
  })
})

describe('declineAge', () => {
  it('склоняет "год" для чисел на 1 (кроме 11)', () => {
    expect(declineAge(21)).toBe('21 год')
    expect(declineAge(1)).toBe('1 год')
  })

  it('склоняет "года" для чисел на 2-4 (кроме 12-14)', () => {
    expect(declineAge(22)).toBe('22 года')
    expect(declineAge(3)).toBe('3 года')
  })

  it('склоняет "лет" для остальных случаев, включая 11-14', () => {
    expect(declineAge(25)).toBe('25 лет')
    expect(declineAge(11)).toBe('11 лет')
    expect(declineAge(14)).toBe('14 лет')
  })
})

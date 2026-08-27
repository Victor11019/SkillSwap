import { describe, expect, it } from 'vitest'
import { emailSchema, passwordSchema, loginSchema } from './validation'
import { registerStep2Schema, registerStep3Schema } from './validation'

describe('emailSchema', () => {
  it('пропускает корректный email', async () => {
    await expect(emailSchema.validate('user@example.com')).resolves.toBe('user@example.com')
  })

  it('отклоняет некорректный email', async () => {
    await expect(emailSchema.validate('not-an-email')).rejects.toThrow('Некорректный email')
  })

  it('требует непустое значение', async () => {
    await expect(emailSchema.validate('')).rejects.toThrow('Введите email')
  })
})

describe('passwordSchema', () => {
  it('отклоняет короткий пароль', async () => {
    await expect(passwordSchema.validate('a1')).rejects.toThrow('не короче 8 символов')
  })

  it('отклоняет пароль без цифр', async () => {
    await expect(passwordSchema.validate('onlyletters')).rejects.toThrow('буквы, и цифры')
  })

  it('пропускает пароль с буквами и цифрами от 8 символов', async () => {
    await expect(passwordSchema.validate('goodpass1')).resolves.toBe('goodpass1')
  })
})

describe('loginSchema', () => {
  it('валидирует связку email+пароль целиком', async () => {
    const result = await loginSchema.validate({ email: 'user@example.com', password: 'goodpass1' })
    expect(result).toEqual({ email: 'user@example.com', password: 'goodpass1' })
  })
})

describe('registerStep2Schema', () => {
  it('требует хотя бы одну подкатегорию «хочу научиться»', async () => {
    await expect(
      registerStep2Schema.validate({
        name: 'Аня',
        birthDate: '2000-01-01',
        gender: 'female',
        city: 'moscow',
        categorySubCategory: {
          category: 'languages',
          subCategory: [],
        },
      }),
    ).rejects.toThrow('Выберите хотя бы одну подкатегорию')
  })

  it('отклоняет пользователей младше 14 лет', async () => {
    const almostFourteen = new Date()
    almostFourteen.setFullYear(almostFourteen.getFullYear() - 13)

    await expect(
      registerStep2Schema.validate({
        name: 'Аня',
        birthDate: almostFourteen.toISOString(),
        gender: 'female',
        city: 'moscow',
        categorySubCategory: {
          category: 'languages',
          subCategory: ['english'],
        },
      }),
    ).rejects.toThrow('доступна с 14 лет')
  })
})

describe('registerStep3Schema — каскад категория/подкатегория', () => {
  it('пропускает подкатегорию, принадлежащую категории', async () => {
    const result = await registerStep3Schema.validate({
      title: 'Английский для собеседований',
      categorySubCategory: {
        category: 'languages',
        subCategory: ['english'],
      },
      description: 'Подготовка к интервью на английском языке.',
    })

    expect(result.categorySubCategory.subCategory).toEqual(['english'])
  })

  it('отклоняет подкатегорию из другой категории', async () => {
    await expect(
      registerStep3Schema.validate({
        title: 'Английский для собеседований',
        categorySubCategory: {
          category: 'languages',
          subCategory: ['yoga'],
        },
        description: 'Подготовка к интервью на английском языке.',
      }),
    ).rejects.toThrow('Подкатегория не соответствует категории')
  })
})

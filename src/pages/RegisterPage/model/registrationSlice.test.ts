import { describe, expect, it } from 'vitest'
import registrationReducer, {
  setStep1,
  setStep2,
  setStep3,
  setStep3Images,
  resetRegistration,
  type RegistrationState,
} from './registrationSlice'
import type {
  RegisterStep1Values,
  RegisterStep2Values,
  RegisterStep3Values,
} from '@/shared/lib/validation'

const initialState: RegistrationState = {
  step1: null,
  step2: null,
  step3: null,
  step3Images: [],
}

const step1Values: RegisterStep1Values = {
  email: 'test@example.com',
  password: 'Password123',
}

const step2Values: RegisterStep2Values = {
  avatar: new File(['avatar'], 'avatar.png', { type: 'image/png' }),
  name: 'Тест Тестов',
  birthDate: '2000-01-01',
  gender: 'male',
  city: 'moscow',
  categorySubCategory: {
    category: 'business',
    subCategory: ['team-management'],
  },
}

const step3Values: RegisterStep3Values = {
  title: 'Учу играть на гитаре',
  categorySubCategory: {
    category: 'creativity',
    subCategory: ['music'],
  },
  description: 'Подробное описание навыка для проверки редьюсера.',
  tags: ['гитара'],
}

describe('registrationSlice', () => {
  it('возвращает начальное состояние по умолчанию', () => {
    expect(registrationReducer(undefined, { type: 'unknown' })).toEqual(initialState)
  })

  it('setStep1 кладёт данные шага 1 и не трогает остальной стейт', () => {
    const state = registrationReducer(initialState, setStep1(step1Values))
    expect(state.step1).toEqual(step1Values)
    expect(state.step2).toBeNull()
    expect(state.step3).toBeNull()
    expect(state.step3Images).toEqual([])
  })

  it('setStep2 кладёт данные шага 2, включая File-аватар', () => {
    const state = registrationReducer(initialState, setStep2(step2Values))
    expect(state.step2).toEqual(step2Values)
    expect(state.step2?.avatar).toBeInstanceOf(File)
  })

  it('setStep3 кладёт данные шага 3', () => {
    const state = registrationReducer(initialState, setStep3(step3Values))
    expect(state.step3).toEqual(step3Values)
  })

  it('setStep3Images сохраняет список File отдельно от step3', () => {
    const images = [new File(['1'], '1.png', { type: 'image/png' })]
    const state = registrationReducer(initialState, setStep3Images(images))
    expect(state.step3Images).toEqual(images)
  })

  it('данные шагов накапливаются независимо друг от друга', () => {
    let state = registrationReducer(initialState, setStep1(step1Values))
    state = registrationReducer(state, setStep2(step2Values))
    state = registrationReducer(state, setStep3(step3Values))

    expect(state.step1).toEqual(step1Values)
    expect(state.step2).toEqual(step2Values)
    expect(state.step3).toEqual(step3Values)
  })

  it('resetRegistration возвращает стейт к начальному после заполнения всех шагов', () => {
    let state = registrationReducer(initialState, setStep1(step1Values))
    state = registrationReducer(state, setStep2(step2Values))
    state = registrationReducer(state, setStep3(step3Values))
    state = registrationReducer(state, setStep3Images([new File(['x'], 'x.png')]))

    state = registrationReducer(state, resetRegistration())

    expect(state).toEqual(initialState)
  })
})

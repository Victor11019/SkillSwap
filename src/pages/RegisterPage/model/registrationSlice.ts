import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  RegisterStep1Values,
  RegisterStep2Values,
  RegisterStep3Values,
} from '@/shared/lib/validation'

export type RegistrationState = {
  step1: RegisterStep1Values | null
  step2: RegisterStep2Values | null
  step3: RegisterStep3Values | null
}

const initialState: RegistrationState = {
  step1: null,
  step2: null,
  step3: null,
}

const registrationSlice = createSlice({
  name: 'registration',
  initialState,
  reducers: {
    setStep1(state, action: PayloadAction<RegisterStep1Values>) {
      state.step1 = action.payload
    },
    setStep2(state, action: PayloadAction<RegisterStep2Values>) {
      state.step2 = action.payload
    },
    setStep3(state, action: PayloadAction<RegisterStep3Values>) {
      state.step3 = action.payload
    },
    resetRegistration() {
      return initialState
    },
  },
})

export const { setStep1, setStep2, setStep3, resetRegistration } = registrationSlice.actions
export default registrationSlice.reducer

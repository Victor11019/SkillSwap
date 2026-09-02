import { configureStore } from '@reduxjs/toolkit'
import filtersReducer from '@/widgets/Filters/FiltersSlice'
import registrationReducer from '@/pages/RegisterPage/model/registrationSlice'
// Импортируй свои slice'ы здесь по мере их создания:
// import skillsReducer from '@/entities/skill/model/skillsSlice'
// import authReducer from '@/features/auth/model/authSlice'

export const store = configureStore({
  reducer: {
    filters: filtersReducer,
    registration: registrationReducer,
    // skills: skillsReducer,
    // auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // avatar на шаге 2 и фото навыка на шаге 3 — реальные File до отправки
        // формы, это осознанное решение, а не забытая сериализация
        ignoredActions: ['registration/setStep2', 'registration/setStep3Images'],
        ignoredPaths: ['registration.step2.avatar', 'registration.step3Images'],
      },
    }),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

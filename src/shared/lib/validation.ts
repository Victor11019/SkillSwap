import * as yup from 'yup'
import { CITIES, type CityKey } from './cities'
import { CATEGORIES, type CategoryKey, type SubcategoryKey } from './categories'

/**
 * Базовые переиспользуемые yup-схемы для форм проекта: логин, три шага
 * регистрации и личный кабинет.
 *
 * ⚠️ Пакет @hookform/resolvers для этого понадобится, но в этом PR он
 * не ставился — установите его (`npm install @hookform/resolvers`),
 * когда будете подключать первую форму.
 *
 * Как использовать с react-hook-form:
 *
 *   import { useForm } from 'react-hook-form'
 *   import { yupResolver } from '@hookform/resolvers/yup'
 *   import { loginSchema, type LoginFormValues } from '@/shared/lib/validation'
 *
 *   const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
 *     resolver: yupResolver(loginSchema),
 *   })
 *
 *   <Input {...register('email')} error={errors.email?.message} />
 */

const CITY_KEYS = CITIES.map((city) => city.key) as CityKey[]
const CATEGORY_KEYS = CATEGORIES.map((category) => category.key) as CategoryKey[]
const SUBCATEGORY_KEYS = CATEGORIES.flatMap((category) =>
  category.subcategories.map((sub) => sub.key)
) as SubcategoryKey[]

// ─── Базовые поля ────────────────────────────────────────────────

export const emailSchema = yup
  .string()
  .trim()
  .required('Введите email')
  .email('Некорректный email')

export const passwordSchema = yup
  .string()
  .required('Введите пароль')
  .min(8, 'Пароль должен быть не короче 8 символов')
  .max(64, 'Пароль слишком длинный (максимум 64 символа)')
  .matches(/^(?=.*[a-zA-Zа-яА-Я])(?=.*\d).+$/, 'Пароль должен содержать и буквы, и цифры')

export const nameSchema = yup
  .string()
  .trim()
  .required('Введите имя')
  .min(2, 'Имя должно быть не короче 2 символов')
  .max(50, 'Имя слишком длинное (максимум 50 символов)')

export const bioSchema = yup.string().trim().max(300, 'Максимум 300 символов').default('')

export const citySchema = yup
  .mixed<CityKey>()
  .oneOf(CITY_KEYS, 'Выберите город из списка')
  .required('Выберите город')

export const genderSchema = yup
  .mixed<'male' | 'female'>()
  .oneOf(['male', 'female'], 'Укажите пол')
  .required('Укажите пол')

export const birthDateSchema = yup
  .string()
  .required('Укажите дату рождения')
  .test('age-14-plus', 'Регистрация доступна с 14 лет', (value) => {
    if (!value) return false
    const birthDate = new Date(value)
    if (Number.isNaN(birthDate.getTime())) return false
    const ageInYears = (Date.now() - birthDate.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
    return ageInYears >= 14
  })

export const subcategoriesWantToLearnSchema = yup
  .array(yup.mixed<SubcategoryKey>().oneOf(SUBCATEGORY_KEYS).required())
  .min(1, 'Выберите хотя бы одну подкатегорию')
  .required()

// не "wantToLearn" — это подкатегория самого навыка, который человек предлагает преподавать
export const skillSubcategorySchema = yup
  .array(yup.mixed<SubcategoryKey>().oneOf(SUBCATEGORY_KEYS).required())
  .min(1, 'Выберите хотя бы одну подкатегорию')
  .max(1, 'Можно выбрать только одну подкатегорию')
  .required()
  .test(
    'belongs-to-category',
    'Подкатегория не соответствует категории',
    function (value) {
      const { category } = this.parent as { category?: CategoryKey }

      if (!category || !value || value.length === 0) return true

      const foundCategory = CATEGORIES.find((item) => item.key === category)
      if (!foundCategory) return true

      return value.every((subKey) =>
        foundCategory.subcategories.some((sub) => sub.key === subKey)
      )
    }
  )

  export const avatarSchema = yup
  .mixed<File>()
  .notRequired()
  .test('is-file', 'Значение должно быть файлом', (value) => !value || value instanceof File)
  .test('file-size', 'Файл не должен быть больше 5 МБ', (value) =>
    !value || value.size <= 5 * 1024 * 1024
  )
  .test('file-type', 'Только изображения', (value) =>
    !value || ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(value.type ?? '')
  )

export const categorySchema = yup
  .mixed<CategoryKey>()
  .oneOf(CATEGORY_KEYS, 'Выберите категорию')
  .required('Выберите категорию')

export const subCategorySchema = yup
  .mixed<SubcategoryKey>()
  .oneOf(SUBCATEGORY_KEYS, 'Выберите подкатегорию')
  .required('Выберите подкатегорию')
  .test('belongs-to-category', 'Подкатегория не соответствует категории', function (value) {
    const { category } = this.parent as { category?: CategoryKey }
    if (!category || !value) return true
    const found = CATEGORIES.find((item) => item.key === category)
    return found ? found.subcategories.some((sub) => sub.key === value) : true
  })

export const skillTitleSchema = yup
  .string()
  .trim()
  .required('Введите название навыка')
  .min(3, 'Минимум 3 символа')
  .max(50, 'Максимум 50 символов') // по ТЗ п.3.8 - было 80, поправил

export const skillDescriptionSchema = yup
  .string()
  .trim()
  .required('Добавьте описание')
  .min(10, 'Минимум 10 символов')
  .max(500, 'Максимум 500 символов')

// не обязательны (min не задан) - только верхняя граница по ТЗ п.3.8
export const tagsSchema = yup
  .array(yup.string().trim().required())
  .max(5, 'Можно добавить не больше 5 тегов')
  .default([])

// ─── Схемы форм ──────────────────────────────────────────────────

/** Логин */
export const loginSchema = yup.object({
  email: emailSchema,
})
export type LoginFormValues = yup.InferType<typeof loginSchema>

/** Регистрация, шаг 1: email + пароль */
export const registerStep1Schema = yup.object({
  email: emailSchema,
  password: passwordSchema,
})
export type RegisterStep1Values = yup.InferType<typeof registerStep1Schema>

/** Регистрация, шаг 2: имя, дата рождения, пол, город, «хочу научиться» */
export const registerStep2Schema = yup.object({
  avatar: avatarSchema,
  name: nameSchema,
  birthDate: birthDateSchema,
  gender: genderSchema,
  city: citySchema,
  categorySubCategory: yup.object({
    category: categorySchema,
    subCategory: subcategoriesWantToLearnSchema,
  }),
})
export type RegisterStep2Values = yup.InferType<typeof registerStep2Schema>

/** Регистрация, шаг 3: название навыка, категория/подкатегория, описание */
export const registerStep3Schema = yup.object({
  title: skillTitleSchema,
  categorySubCategory: yup.object({
    category: categorySchema,
    subCategory: skillSubcategorySchema,
  }),
  description: skillDescriptionSchema,
  tags: tagsSchema,
})
export type RegisterStep3Values = yup.InferType<typeof registerStep3Schema>

/**
 * Личный кабинет — Личные данные. Смена пароля — опциональное поле:
 * показывается по клику на карандаш, поэтому required только когда
 * пользователь вообще начал его заполнять.
 */
export const profileSchema = yup.object({
  name: nameSchema,
  email: emailSchema,
  birthDate: birthDateSchema,
  gender: genderSchema,
  city: citySchema,
  bio: bioSchema,
  newPassword: yup
    .string()
    .transform((value: string) => (value ? value : undefined))
    .notRequired()
    .min(8, 'Пароль должен быть не короче 8 символов')
    .max(64, 'Пароль слишком длинный (максимум 64 символа)')
    .matches(/^(?=.*[a-zA-Zа-яА-Я])(?=.*\d).+$/, 'Пароль должен содержать и буквы, и цифры'),
})
export type ProfileFormValues = yup.InferType<typeof profileSchema>

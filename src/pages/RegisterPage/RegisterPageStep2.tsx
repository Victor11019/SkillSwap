import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useNavigate } from 'react-router-dom'
import { registerStep2Schema, type RegisterStep2Values } from '@/shared/lib/validation'

import { birthDateValueToDate, dateToBirthDateValue } from '@/shared/lib/helpers'

import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setStep2 } from './model/registrationSlice'

import { Button } from '@/shared/ui/Button'
import { Input } from '@/shared/ui/Input'
import { AvatarUpload } from '@/shared/ui/AvatarUpload'
import { DatePicker } from '@/shared/ui/DatePicker'
import { Select } from '@/shared/ui/Select'

import { InputSelect } from '@/shared/ui/InputSelect'
import { SelectCheckboxRelative } from '@/shared/ui/SelectCheckboxRelative'

import { CITIES } from '@/shared/lib/cities'
import { CATEGORIES } from '@/shared/lib/categories'
import { ROUTES } from '@/shared/lib/constants';
import { assetUrl } from '@/shared/lib/helpers'

import styles from './RegisterPage.module.css'

export default function RegisterPageStep2() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const savedStep2 = useAppSelector((state) => state.registration.step2)

  // ИСПРАВЛЕНО: добавлены явные defaultValues с валидными значениями для TypeScript
  const defaultValues: RegisterStep2Values = savedStep2 ?? {
    avatar: undefined,
    name: '',
    birthDate: '',
    gender: 'male', 
    city: CITIES[0]?.key ?? 'moscow', 
    categorySubCategory: {
      category: CATEGORIES[0]?.key ?? 'business', 
      subCategory: [], 
    },
  }

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<RegisterStep2Values>({
    resolver: yupResolver(registerStep2Schema),
    mode: 'onChange',
    defaultValues,
  })

  const onSubmit = (data: RegisterStep2Values) => {
    dispatch(setStep2(data))
    // 'step-3' здесь резолвится ОТНОСИТЕЛЬНО текущего /register/step-2 -
    // получается /register/step-2/step-3, а не соседний шаг. поднимаемся на уровень выше
    navigate(`${ROUTES.REGISTER_STEP_3}`);
  }

  return (
    <div className={styles.page}>
      <div className={styles.columns}>
        {/* Левая колонка — форма */}
        <div className={styles.formColumn}>
          <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <Controller
              name="avatar"
              control={control}
              render={({ field }) => (
                <AvatarUpload
                  error={errors.avatar?.message}
                  onChange={(file) => field.onChange(file)}
                />
              )}
            />

            <div className={styles.field}>
              <label htmlFor="name" className={styles.label}>
                Имя
              </label>
              <Input
                className={styles.input}
                id="name"
                placeholder="Введите ваше имя"
                error={errors.name?.message}
                {...register('name')}
              />
            </div>

            <div className={styles.wrapperfield}>
              <div className={styles.field}>
                <label htmlFor="birthDate" className={styles.label}>
                  Дата рождения
                </label>
                <Controller
                  name="birthDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      className={styles.input}
                      id="birthDate"
                      value={birthDateValueToDate(field.value)}
                      onChange={(date) => field.onChange(dateToBirthDateValue(date))}
                      onBlur={field.onBlur}
                      dateFormat="dd.MM.yyyy"
                      placeholderText="дд.мм.гггг"
                      minDate={new Date(1900, 0, 1)}
                      maxDate={new Date()}
                      error={errors.birthDate?.message as string | undefined}
                    />
                  )}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="gender" className={styles.label}>
                  Пол
                </label>
                <Select
                  className={styles.input}
                  id="gender"
                  error={errors.gender?.message}
                  {...register('gender')}
                  options={[
                    { key: 'female', label: 'Женский' },
                    { key: 'male', label: 'Мужской' },
                  ]}
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="city" className={styles.label}>
                Город
              </label>
              <Controller
                name="city"
                control={control}
                render={({ field }) => (
                  <InputSelect
                    id="city"
                    placeholder="Не указан"
                    error={errors.city?.message}
                    options={CITIES}
                    value={field.value}
                    onChange={(selectedKey) => field.onChange(selectedKey)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    className={styles.input}
                  />
                )}
              />
            </div>

            <div className={styles.field}>
              <Controller
                name="categorySubCategory"
                control={control}
                render={({ field }) => (
                  <SelectCheckboxRelative
                    categoryError={errors.categorySubCategory?.category?.message}
                    subCategoryError={errors.categorySubCategory?.subCategory?.message}
                    options={CATEGORIES}
                    value={field.value}
                    // ИСПРАВЛЕНО: передаём field.onChange напрямую, без промежуточной функции
                    onChange={field.onChange}
                    ref={field.ref}
                    label="Категория навыка, которому хотите научиться"
                    subLabel="Подкатегория навыка, которому хотите научиться"
                    placeholder="Выберите категорию"
                    subPlaceholder="Выберите подкатегорию"
                    labelMargin={8}
                    height={48}
                    itemMargin={16}
                    mode="multipleSub"
                  />
                )}
              />
            </div>

            <div className={styles.wrapperfield}>
              <Button
                onClick={() => navigate(-1)}
                variant="secondary"
                className={styles.submitButton}
              >
                Назад
              </Button>
              <Button
                variant="primary"
                type="submit"
                disabled={!isValid}
                className={styles.submitButton}
              >
                Далее
              </Button>
            </div>
          </form>
        </div>

        <div className={styles.welcomeColumn}>
          <div className={styles.welcomeContent}>
            <img
              src={assetUrl('/images/user-info.svg')}
              alt="SkillSwap illustration"
              className={styles.welcomeImage}
            />
            <h2 className={styles.welcomeTitle}>Расскажите немного о себе</h2>
            <p className={styles.welcomeText}>
              Это поможет другим людям лучше вас узнать, чтобы выбрать для обмена
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
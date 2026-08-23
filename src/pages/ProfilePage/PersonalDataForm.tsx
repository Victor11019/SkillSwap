import { useRef, useState, type ChangeEvent } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { Avatar } from '@/shared/ui/Avatar'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { DatePicker } from '@/shared/ui/DatePicker'
import { CITIES } from '@/shared/lib/cities'
import { profileSchema, type ProfileFormValues } from '@/shared/lib/validation'
import { dateToBirthDateValue, birthDateValueToDate } from '@/shared/lib/helpers'
import { saveProfileOverride } from '@/entities/user/model/profileOverrides'
import type { User } from '@/entities/user/model/types'
import editIcon from './edit.svg'
import galleryEditIcon from './gallery-edit.svg'
import chevronDownIcon from './chevron-down.svg'
import styles from './PersonalDataForm.module.css'

type PersonalDataFormProps = {
  user: User
  onSaved: (user: User) => void
}

export function PersonalDataForm({ user, onSaved }: PersonalDataFormProps) {
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl)
  const [isEmailEditable, setIsEmailEditable] = useState(false)
  const [isNameEditable, setIsNameEditable] = useState(false)
  const [isBioEditable, setIsBioEditable] = useState(false)
  const [isPasswordFieldVisible, setIsPasswordFieldVisible] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: yupResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      birthDate: user.birthDate ?? '',
      gender: user.gender,
      city: user.city,
      bio: user.bio,
      newPassword: '',
    },
  })

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      setAvatarUrl(dataUrl)
      saveProfileOverride(user.id, { avatarUrl: dataUrl })
      onSaved({ ...user, avatarUrl: dataUrl })
    }
    reader.readAsDataURL(file)
  }

  function onSubmit(values: ProfileFormValues) {
    const patch = {
      name: values.name,
      email: values.email,
      birthDate: values.birthDate,
      gender: values.gender,
      city: values.city,
      bio: values.bio,
    }
    saveProfileOverride(user.id, patch)
    onSaved({ ...user, ...patch, avatarUrl })

    reset({ ...values, newPassword: '' })
    setIsEmailEditable(false)
    setIsNameEditable(false)
    setIsBioEditable(false)
    setIsPasswordFieldVisible(false)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.fields}>
        <label className={styles.label} htmlFor="email">
          Почта
        </label>
        <div className={styles.editableRow}>
          <Input
            id="email"
            type="email"
            readOnly={!isEmailEditable}
            className={styles.inputWithIcon}
            error={errors.email?.message}
            {...register('email')}
          />
          <button
            type="button"
            className={styles.editButton}
            onClick={() => setIsEmailEditable(true)}
            aria-label="Редактировать почту"
          >
            <img src={editIcon} alt="" />
          </button>
        </div>

        {!isPasswordFieldVisible ? (
          <button
            type="button"
            className={styles.changePassword}
            onClick={() => setIsPasswordFieldVisible(true)}
          >
            Изменить пароль
          </button>
        ) : (
          <>
            <label className={styles.label} htmlFor="newPassword">
              Новый пароль
            </label>
            <Input
              id="newPassword"
              type="password"
              placeholder="Введите новый пароль"
              error={errors.newPassword?.message}
              {...register('newPassword')}
            />
          </>
        )}

        <label className={styles.label} htmlFor="name">
          Имя
        </label>
        <div className={styles.editableRow}>
          <Input
            id="name"
            readOnly={!isNameEditable}
            className={styles.inputWithIcon}
            error={errors.name?.message}
            {...register('name')}
          />
          <button
            type="button"
            className={styles.editButton}
            onClick={() => setIsNameEditable(true)}
            aria-label="Редактировать имя"
          >
            <img src={editIcon} alt="" />
          </button>
        </div>

        <div className={styles.row}>
          <div className={styles.rowField}>
            <label className={styles.label} htmlFor="birthDate">
              Дата рождения
            </label>
            <Controller
              control={control}
              name="birthDate"
              render={({ field }) => (
                <DatePicker
                  id="birthDate"
                  value={birthDateValueToDate(field.value)}
                  onChange={(date) => field.onChange(dateToBirthDateValue(date))}
                  onBlur={field.onBlur}
                  maxDate={new Date()}
                  error={errors.birthDate?.message}
                />
              )}
            />
          </div>

          <div className={styles.rowField}>
            <label className={styles.label} htmlFor="gender">
              Пол
            </label>
            <div className={styles.selectWrapper}>
              <select id="gender" className={styles.select} {...register('gender')}>
                <option value="female">Женский</option>
                <option value="male">Мужской</option>
              </select>
              <img src={chevronDownIcon} alt="" className={styles.selectChevron} />
            </div>
            {errors.gender && <span className={styles.errorText}>{errors.gender.message}</span>}
          </div>
        </div>

        <label className={styles.label} htmlFor="city">
          Город
        </label>
        <div className={styles.selectWrapper}>
          <select id="city" className={styles.select} {...register('city')}>
            {CITIES.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </select>
          <img src={chevronDownIcon} alt="" className={styles.selectChevron} />
        </div>
        {errors.city && <span className={styles.errorText}>{errors.city.message}</span>}

        <label className={styles.label} htmlFor="bio">
          О себе
        </label>
        <div className={styles.editableRow}>
          <textarea
            id="bio"
            className={styles.textarea}
            readOnly={!isBioEditable}
            {...register('bio')}
          />
          <button
            type="button"
            className={styles.editButton}
            onClick={() => setIsBioEditable(true)}
            aria-label="Редактировать «О себе»"
          >
            <img src={editIcon} alt="" />
          </button>
        </div>
        {errors.bio && <span className={styles.errorText}>{errors.bio.message}</span>}

        <Button type="submit" disabled={!isDirty || isSubmitting} className={styles.saveButton}>
          Сохранить
        </Button>
      </div>

      <div className={styles.avatarBlock}>
        <Avatar avatarUrl={avatarUrl} name={user.name} size="large" />
        <button
          type="button"
          className={styles.avatarUploadButton}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Изменить фото"
        >
          <img src={galleryEditIcon} alt="" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className={styles.hiddenFileInput}
          onChange={handleAvatarChange}
        />
      </div>
    </form>
  )
}

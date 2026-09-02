import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import type { RegisterStep3Values } from '@/shared/lib/validation'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setStep3, setStep3Images, resetRegistration } from './model/registrationSlice'
import { saveAuthUser, MOCK_CURRENT_USER_ID } from '@/features/auth/model/authUtils'
import { fetchUserByEmail } from '@/api/users'
import { ROUTES } from '@/shared/lib/constants'
import { SkillForm } from '@/features/skill-form'
import { SkillCard } from '@/widgets/SkillCard'
import { Modal } from '@/shared/ui/Modal'
import { Button } from '@/shared/ui/Button'
import styles from './RegisterPage.module.css'
import { assetUrl } from '@/shared/lib/helpers'

export default function RegisterPageStep3() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const step1 = useAppSelector((state) => state.registration.step1)
  const step2 = useAppSelector((state) => state.registration.step2)
  const savedStep3 = useAppSelector((state) => state.registration.step3)

  // то, что человек отправил через "Продолжить", но ещё не подтвердил в модалке -
  // пока не в сторе, чтобы "Редактировать" не оставлял мусор в step3 при отмене
  const [pendingValues, setPendingValues] = useState<RegisterStep3Values | null>(null)
  const [pendingImages, setPendingImages] = useState<File[]>([])

  // блобы для превью в модалке - пересоздаются только когда реально меняются
  // выбранные файлы, и подчищаются за собой (см. тот же приём в ImageDropZone)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)
  const [imagePreviewUrls, setImagePreviewUrls] = useState<string[]>([])

  useEffect(() => {
    if (!step2?.avatar) return
    const url = URL.createObjectURL(step2.avatar)
    setAvatarPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [step2?.avatar])

  useEffect(() => {
    const urls = pendingImages.map((file) => URL.createObjectURL(file))
    setImagePreviewUrls(urls)
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [pendingImages])

  // прямой заход на step-3 без пройденных 1 и 2 - в сторе пусто, откатываем на начало
  if (!step1 || !step2) {
    return <Navigate to={ROUTES.REGISTER} replace />
  }

  const handleSubmit = (values: RegisterStep3Values, images: File[]) => {
    setPendingValues(values)
    setPendingImages(images)
  }

  const handleEdit = () => {
    setPendingValues(null)
  }

  const handleDone = async () => {
    if (!pendingValues) return

    dispatch(setStep3(pendingValues))
    dispatch(setStep3Images(pendingImages))

    // это учебный проект на моках без бэкенда: skills.json/users.json только
    // читаются, реально создать пользователя или навык негде. "Завершить
    // регистрацию" здесь = залогинить данными шагов 1-2, третий шаг в API
    // не улетает никуда - только в превью.
    //
    // важно: id нельзя генерировать случайно - Header и все защищённые
    // страницы тянут текущего пользователя через fetchUserById из
    // users.json, и рандомный id там просто не найдётся (проверено вручную -
    // без этого человек молча остаётся "разлогинен" после регистрации).
    // если введённый email уже есть в моках - берём его, иначе притворяемся
    // тем же мок-пользователем, что и остальной guest-бутстрап в authUtils
    const existingUser = await fetchUserByEmail(step1.email)

    saveAuthUser({
      id: existingUser?.id ?? MOCK_CURRENT_USER_ID,
      name: step2.name,
      email: step1.email,
    })

    dispatch(resetRegistration())
    navigate(ROUTES.HOME)
  }

  const previewSkill: Skill | null = pendingValues
    ? {
        id: 'preview',
        title: pendingValues.title,
        description: pendingValues.description,
        subcategory: pendingValues.categorySubCategory.subCategory[0],
        tags: pendingValues.tags ?? [],
        images: imagePreviewUrls,
        authorId: 'preview',
        createdAt: new Date().toISOString(),
      }
    : null

  const previewAuthor: User | null = pendingValues
    ? {
        id: 'preview',
        name: step2.name,
        email: step1.email,
        avatarUrl: avatarPreviewUrl,
        createdAt: new Date().toISOString(),
        city: step2.city,
        gender: step2.gender,
        bio: '',
        birthDate: step2.birthDate,
        subcategoriesWantToLearn: step2.categorySubCategory.subCategory,
        likesCount: 0,
        favoriteIds: [],
      }
    : null

  return (
    <div className={styles.page}>
      <div className={styles.columns}>
        <div className={styles.step3Form}>
          <SkillForm onSubmit={handleSubmit} defaultValues={savedStep3 ?? undefined} onBack={() => navigate(-1)} />
        </div>

        {/* Правая колонка — иллюстрация, по аналогии с шагом 1 и 2 (#150) */}
        <div className={styles.welcomeColumn}>
          <div className={styles.welcomeContent}>
            <img
              src={assetUrl('/images/light-bulb.png')}
              alt="SkillSwap illustration"
              className={styles.welcomeImage}
            />
            <h2 className={styles.welcomeTitle}>Расскажите о своём навыке</h2>
            <p className={styles.welcomeText}>
              Опишите, чему готовы научить — это увидят те, кто ищет именно такой обмен
            </p>
          </div>
        </div>
      </div>

      {previewSkill && previewAuthor && (
        <Modal onClose={handleEdit}>
          <SkillCard skill={previewSkill} author={previewAuthor} />

          <div className={styles.previewActions}>
            <Button variant="secondary" onClick={handleEdit}>
              Редактировать
            </Button>
            <Button variant="primary" onClick={handleDone}>
              Готово
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

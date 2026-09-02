import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchAllSkills } from '@/api/skills'
import type { Skill } from '@/entities/skill/model/types'
import { saveSkillOverride } from '@/entities/skill/model/skillOverrides'
import { SkillForm } from '@/features/skill-form'
import { getAuthUser } from '@/features/auth/model/authUtils'
import { getCategoryBySubcategory } from '@/shared/lib/categories'
import { ROUTES } from '@/shared/lib/constants'
import type { RegisterStep3Values } from '@/shared/lib/validation'
import { Gallery } from '@/widgets/Gallery'
import styles from './CreateSkillPage.module.css'

// blob-ссылка из URL.createObjectURL умирает после перезагрузки страницы,
// а фото навыка должно реально сохраниться в localStorage - поэтому
// конвертируем File в base64 (data URL), который переживает reload
function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export default function CreateSkillPage() {
  const navigate = useNavigate()

  const [skill, setSkill] = useState<Skill | null>(null)
  const [nextSkillId, setNextSkillId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const authUser = getAuthUser()
  const authUserId = authUser?.id

  useEffect(() => {
    if (!authUserId) {
      setLoadError('Не удалось определить пользователя')
      setIsLoading(false)
      return
    }

    fetchAllSkills()
      .then((skills) => {
        const userSkill = skills.find((item) => item.authorId === authUserId)

        setSkill(userSkill ?? null)
        setNextSkillId(`skill-${skills.length + 1}`)
      })
      .catch(() => setLoadError('Не удалось загрузить навык'))
      .finally(() => setIsLoading(false))
  }, [authUserId])

  if (isLoading) {
    return <main className={styles.page}>Загрузка...</main>
  }

  if (loadError || !authUserId) {
    return <main className={styles.page}>{loadError}</main>
  }

  const category = skill
    ? getCategoryBySubcategory(skill.subcategory)
    : undefined

  const defaultValues: Partial<RegisterStep3Values> | undefined = skill
    ? {
        title: skill.title,
        description: skill.description,
        categorySubCategory: category
          ? {
              category,
              subCategory: [skill.subcategory],
            }
          : undefined,
      }
    : undefined

    const handleSubmit = async (
      values: RegisterStep3Values,
      images: File[],
    ) => {
      const newImageUrls = await Promise.all(images.map(fileToDataUrl))

      const imageUrls = [
        ...(skill?.images ?? []),
        ...newImageUrls,
      ]

      const updatedSkill: Skill = {
        id: skill?.id ?? nextSkillId,
        title: values.title,
        description: values.description,
        subcategory: values.categorySubCategory.subCategory[0],
        tags: skill?.tags ?? [],
        images: imageUrls,
        authorId: authUserId,
        createdAt: skill?.createdAt ?? new Date().toISOString(),
      }

      saveSkillOverride(updatedSkill)
      navigate(ROUTES.PROFILE)
    }

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>
          {skill ? 'Редактирование навыка' : 'Создание навыка'}
        </h1>

        {skill && (
          <Gallery
            images={skill.images}
            className={styles.gallery}
          />
        )}

        <SkillForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onBack={() => navigate(ROUTES.PROFILE)}
        />
      </section>
    </main>
  )
}

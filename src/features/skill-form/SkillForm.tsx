import { useForm, Controller } from 'react-hook-form'
import { useState } from 'react'
import { yupResolver } from '@hookform/resolvers/yup'
import { registerStep3Schema, type RegisterStep3Values } from '@/shared/lib/validation'
import { SelectCheckboxRelative } from '@/shared/ui/SelectCheckboxRelative'
import { CATEGORIES } from '@/shared/lib/categories'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { ImageDropZone } from './ImageDropZone'
import { TagsInput } from './TagsInput'
import styles from './SkillForm.module.css'

type SkillFormProps = {
  onSubmit: (values: RegisterStep3Values, images: File[]) => void
  defaultValues?: Partial<RegisterStep3Values>
  onBack?: () => void
}

export function SkillForm({ onSubmit, defaultValues, onBack }: SkillFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isValid },
  } = useForm<RegisterStep3Values>({
    resolver: yupResolver(registerStep3Schema),
    mode: 'onChange',
    defaultValues,
  })

  const [images, setImages] = useState<File[]>([])

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values, images))} className={styles.form}>
      <div className={styles.field}>
        <label className={styles.label}>Название навыка</label>
        <Input
          placeholder="Введите название вашего навыка"
          error={errors.title?.message}
          {...register('title')}
        />
      </div>

      <Controller
        name="categorySubCategory"
        control={control}
        render={({ field }) => (
          <SelectCheckboxRelative
            options={CATEGORIES}
            value={field.value}
            onChange={field.onChange}
            mode="singleSub"
            label="Категория навыка"
            subLabel="Подкатегория навыка"
            placeholder="Выберите категорию навыка"
            subPlaceholder="Выберите подкатегорию навыка"
            labelMargin={8}
            height={44}
            itemMargin={16}
            categoryError={errors.categorySubCategory?.category?.message}
            subCategoryError={errors.categorySubCategory?.subCategory?.message}
          />
        )}
      />

      <div className={styles.field}>
        <label className={styles.label}>Описание</label>
        <textarea
          placeholder="Коротко опишите, чему можете научить"
          className={styles.textarea}
          {...register('description')}
        />
        {errors.description && <span className={styles.errorText}>{errors.description.message}</span>}
      </div>

      <Controller
        name="tags"
        control={control}
        render={({ field }) => (
          <TagsInput value={field.value ?? []} onChange={field.onChange} error={errors.tags?.message} />
        )}
      />

      <ImageDropZone value={images} onChange={setImages} />

      <div className={styles.buttons}>
        {onBack && (
          <Button variant="secondary" type="button" onClick={onBack}>
            Назад
          </Button>
        )}
        <Button variant="primary" type="submit" disabled={!isValid}>
          Продолжить
        </Button>
      </div>
    </form>
  )
}

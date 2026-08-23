import { useState } from 'react'
import { RadioGroup } from '@/shared/ui/RadioGroup'

type Gender = 'doesntMatter' | 'male' | 'female'

const GENDER_OPTIONS = [
  { value: 'doesntMatter', label: 'Не имеет значения' },
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]

export function GenderFilter() {
  const [gender, setGender] = useState<Gender>('doesntMatter')

  return (
    <RadioGroup
      label="Пол автора"
      name="gender"
      options={GENDER_OPTIONS}
      value={gender}
      onChange={(value) => setGender(value as Gender)}
    />
  )
}

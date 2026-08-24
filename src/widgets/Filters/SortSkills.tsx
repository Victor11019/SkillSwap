import { useState } from 'react'
import { RadioGroup } from '@/shared/ui/RadioGroup'

type Options = 'newest' | 'oldest'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
]

export function SortSkills() {
  const [option, setOption] = useState<Options>('newest')

  return (
    <RadioGroup
      label="Сортировка"
      name="sort"
      options={SORT_OPTIONS}
      value={option}
      onChange={(value) => setOption(value as Options)}
    />
  )
}

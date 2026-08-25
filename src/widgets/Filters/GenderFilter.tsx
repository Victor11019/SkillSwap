import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { setGenderFilter, type GenderFilterOption } from '@/widgets/Filters/FiltersSlice'
import { RadioGroup } from '@/shared/ui/RadioGroup'

const GENDER_OPTIONS = [
  { value: 'doesntMatter', label: 'Не имеет значения' },
  { value: 'male', label: 'Мужской' },
  { value: 'female', label: 'Женский' },
]

export function GenderFilter() {
  const gender = useAppSelector((state) => state.filters.genderFilter)
  const dispatch = useAppDispatch()

  return (
    <RadioGroup
      label="Пол автора"
      name="gender"
      options={GENDER_OPTIONS}
      value={gender}
      onChange={(v) => dispatch(setGenderFilter(v as GenderFilterOption))}
    />
  )
}

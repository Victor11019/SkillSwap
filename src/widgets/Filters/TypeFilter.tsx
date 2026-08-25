import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setTypeFilter, type TypeFilterOption }  from './FiltersSlice'
import { RadioGroup } from '@/shared/ui/RadioGroup'

const TYPE_OPTIONS = [
  { value: 'all', label: 'Всё' },
  { value: 'wantToLearn', label: 'Хочу научиться' },
  { value: 'wantToTeach', label: 'Могу научить' },
]

export function TypeFilter() {
  const type = useAppSelector((state) => state.filters.typeFilter)
  const dispatch = useAppDispatch()

  return (
    <RadioGroup
      label="Тип навыка"
      name="type"
      options={TYPE_OPTIONS}
      value={type}
      onChange={(v) => dispatch(setTypeFilter(v as TypeFilterOption))}
    />
  )
}

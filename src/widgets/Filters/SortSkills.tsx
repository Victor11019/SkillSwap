import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { setSortBy, type SortByOption } from './FiltersSlice'
import { RadioGroup } from '@/shared/ui/RadioGroup'

const SORT_OPTIONS = [
  { value: 'newest', label: 'Сначала новые' },
  { value: 'oldest', label: 'Сначала старые' },
]

export function SortSkills() {
  const option = useAppSelector((state) => state.filters.sortBy)
  const dispatch = useAppDispatch()

  return (
    <RadioGroup
      label="Сортировка"
      name="sort"
      options={SORT_OPTIONS}
      value={option}
      onChange={(v) => dispatch(setSortBy(v as SortByOption))}
    />
  )
}

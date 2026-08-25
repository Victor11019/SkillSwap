import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleCityFilter } from './FiltersSlice'
import { CITIES } from '@/shared/lib/cities'
import { Checkbox } from '@/shared/ui/Checkbox'
import styles from './Filters.module.css'

export function CityFilter() {
  const selectedCities = useAppSelector((state) => state.filters.cityFilter)
  const dispatch = useAppDispatch()

  return (
    <div className={styles.section}>
      <p className={styles.title}>Город</p>
      <div className={styles.optionsListInline}>
        {CITIES.map((cityOption) => (
          <Checkbox
            key={cityOption.key}
            label={cityOption.label}
            checked={selectedCities.includes(cityOption.key)}
            onChange={() => dispatch(toggleCityFilter(cityOption.key))}
          />
        ))}
      </div>
    </div>
  )
}

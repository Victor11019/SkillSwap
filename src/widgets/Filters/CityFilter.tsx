import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleCityFilter } from './FiltersSlice'
import { CITIES } from '@/shared/lib/cities'
import { Checkbox } from '@/shared/ui/Checkbox'
import styles from './Filters.module.css'
import { CollapsibleList } from '@/shared/ui/CollapsibleList'

type TCityFilterProps = {
  direction?: 'row' | 'column';
}

export function CityFilter({direction = 'row'}: TCityFilterProps) {
  const selectedCities = useAppSelector((state) => state.filters.cityFilter)
  const dispatch = useAppDispatch()

  return (
    <div className={styles.section}>
      <p className={styles.title}>Город</p>
      <div className={styles.optionsListInline} style={{flexDirection: direction}}>
        <CollapsibleList
          items={CITIES}
          limit={5}
          expandLabel="Все города"
          collapseLabel="Скрыть города"
          renderItem={(cityOption) => (
            <Checkbox
              key={cityOption.key}
              label={cityOption.label}
              checked={selectedCities.includes(cityOption.key)}
              onChange={() => dispatch(toggleCityFilter(cityOption.key))}
            />
          )}
        />
      </div>
    </div>
  )
}

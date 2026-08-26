import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { resetFilters, selectActiveFiltersCount } from './FiltersSlice'
import styles from './Filters.module.css'

export function FiltersHeader() {
  const activeCount = useAppSelector((state) => selectActiveFiltersCount(state.filters))
  const dispatch = useAppDispatch()

  return (
    <div className={styles.header}>
      <h2 className={styles.headerTitle}>Фильтры{activeCount > 0 && ` (${activeCount})`}</h2>

      {activeCount > 0 && (
        <button type="button" className={styles.reset} onClick={() => dispatch(resetFilters())}>
          Сбросить
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="m4 4 8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  )
}

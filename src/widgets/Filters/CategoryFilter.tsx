import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { toggleCategoryFilter, toggleCategoryGroup } from './FiltersSlice'
import { CATEGORIES, type CategoryKey } from '@/shared/lib/categories'
import { Checkbox } from '@/shared/ui/Checkbox'
import styles from './Filters.module.css'
import { CollapsibleList } from '@/shared/ui/CollapsibleList'

export function CategoryFilter() {
  const selectedCategories = useAppSelector((state) => state.filters.categoryFilter)
  const dispatch = useAppDispatch()

  // раскрытых категорий может быть несколько одновременно
  const [expandedCategories, setExpandedCategories] = useState<CategoryKey[]>([])

  function toggleExpand(key: CategoryKey) {
    setExpandedCategories((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    )
  }

  return (
    <div className={styles.section}>
      <p className={styles.title}>Категория</p>
      <CollapsibleList
        items={CATEGORIES}
        limit={5}
        expandLabel="Все категории"
        collapseLabel="Скрыть категории"


        renderItem={(category) => {
          const subKeys = category.subcategories.map((sub) => sub.key)
          const selectedCount = subKeys.filter((key) => selectedCategories.includes(key)).length

          const isAllSelected = selectedCount === subKeys.length
          const isSomeSelected = selectedCount > 0 && selectedCount < subKeys.length
          const isExpanded = expandedCategories.includes(category.key)
          const subListId = `subcategories-${category.key}`

          return (
            <div key={category.key} className={styles.categoryBlock}>
              <div className={styles.categoryRow}>
                <Checkbox
                  aria-label={category.label}
                  checked={isAllSelected}
                  indeterminate={isSomeSelected}
                  onChange={() => dispatch(toggleCategoryGroup(subKeys))}
                />

                <button
                  type="button"
                  className={styles.categoryToggle}
                  onClick={() => toggleExpand(category.key)}
                  aria-expanded={isExpanded}
                  aria-controls={subListId}
                >
                  {category.label}
                  <svg
                    className={`${styles.chevron} ${isExpanded ? styles.chevronOpen : ''}`}
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m4 6 4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>

              {isExpanded && (
                <div className={styles.subList} id={subListId}>
                  {category.subcategories.map((sub) => (
                    <Checkbox
                      key={sub.key}
                      label={sub.label}
                      level={1}
                      checked={selectedCategories.includes(sub.key)}
                      onChange={() => dispatch(toggleCategoryFilter(sub.key))}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        }}
      />
    </div>
  )
}

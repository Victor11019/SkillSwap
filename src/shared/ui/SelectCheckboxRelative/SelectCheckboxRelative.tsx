import { useState, forwardRef, useRef, useMemo } from 'react'
import { UseControllerProps, useController } from 'react-hook-form'
import styles from './SelectCheckboxRelative.module.css'
import arrowDown from '@/shared/assets/images/chevron-down.svg'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'

type subOptionTypes = {
  key: string
  label: string
}
type OptionType = {
  key: string
  label: string
  color?: string
  subcategories: ReadonlyArray<subOptionTypes>
}

interface SelectCheckboxRelativeProps extends Omit<UseControllerProps, 'name'> {
  options: ReadonlyArray<OptionType>
  isMulti?: boolean
}

export const SelectCheckboxRelative = forwardRef<HTMLDivElement, SelectCheckboxRelativeProps>(({ control, name, options, isMulti = false }, ref) => {
  const { field, fieldState } = useController({ name, control })

  const value = field.value as string | string[] | null | undefined

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null)

  const [isCategoryOpen, setIsCategoryOpen] = useState(false)
  const [isSubcategoryOpen, setIsSubcategoryOpen] = useState(false)

  const findCategory = (key: string | null | undefined) =>
    key ? options.find((o) => o.key === key) : undefined

  const getSubcategoriesForCategory = () => {
    if (!selectedCategory) return []
    const category = findCategory(selectedCategory)
    return category ? category.subcategories : []
  }

  const allSubcategory = useMemo(() => {
    const result: subOptionTypes[] = []
    for (const cat of options) {
      result.push(...cat.subcategories)
    }
    return result
  }, [options])

  const resolveCategoryFromSubcategory = (subKey: string | null) => {
    if (!subKey) return null
    for (const cat of options) {
      if (cat.subcategories.some((s) => s.key === subKey)) {
        return cat.key
      }
    }
    return null
  }

  const handleCategoryCheckbox = (key: string) => {
    console.log(' handleCategoryCheckbox', key)

    setSelectedCategory(key)
    // onCategoryChange?.(key)
    setIsCategoryOpen(false)
  }

  const handleSubcategoryCheckbox = (key: string) => {
    console.log('handleSubcategoryCheckbox', key)
    setSelectedSubcategory(key)
    // onSubcategoryChange?.(key)

    const resolvedCategoryKey = resolveCategoryFromSubcategory(key)
    if (resolvedCategoryKey && resolvedCategoryKey !== selectedCategory) {
      setSelectedCategory(resolvedCategoryKey)
      // onCategoryChange?.(resolvedCategoryKey)
    }

    setIsSubcategoryOpen(false)
  }

  const selectedCategoryLabel = selectedCategory
    ? options.find((o) => o.key === selectedCategory)?.label
    : ''
  const selectedSubcategoryLabel = selectedSubcategory
    ? getSubcategoriesForCategory().find((s) => s.key === selectedSubcategory)?.label
    : ''

  return (
    <div className={styles.categories}>
      <div>
        <label className={styles.categoriesLabel}>Категория</label>
        <div
          onClick={() => setIsCategoryOpen((statusOpen) => !statusOpen)}
          className={styles.inputMimic}
        >
          <span>{selectedCategoryLabel || 'Выберите категорию'}</span>
          <img src={arrowDown} alt="раскрыть список" className={styles.arrow} />
        </div>
        {isCategoryOpen && (
          <div className={styles.categoryWrapper}>
            {options.map((opt) => (
              <label key={opt.key} className={styles.categoryLabel}>
                <input
                  type="checkbox"
                  checked={selectedCategory === opt.key}
                  onChange={() => handleCategoryCheckbox(opt.key)}
                />
                {opt.label}
              </label>
            ))}
          </div>
        )}
      </div>
      {selectedCategory}

      <div>
        <label className={styles.subCategoriesLabel}>Подкатегория</label>
        <div
          onClick={() => setIsSubcategoryOpen((statusOpen) => !statusOpen)}
          className={styles.inputMimic}
        >
          <span>{selectedSubcategoryLabel || 'Выберите подкатегорию'}</span>
          <img src={arrowDown} alt="раскрыть список" className={styles.arrow} />
        </div>
        {isSubcategoryOpen && (
          <div className={styles.categoryWrapper}>
            {(selectedCategory ? getSubcategoriesForCategory() : allSubcategory.slice(0, 10)).map((sub) => (
              <label
                key={sub.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '8px 12px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={selectedSubcategory === sub.key}
                  onChange={() => handleSubcategoryCheckbox(sub.key)}
                  style={{ marginRight: '8px' }}
                />
                {sub.label}
              </label>
            ))}
          </div>
        )}

        {selectedSubcategory}
      </div>
    </div>
  )
}
)

SelectCheckboxRelative.displayName = 'SelectCheckboxRelative'

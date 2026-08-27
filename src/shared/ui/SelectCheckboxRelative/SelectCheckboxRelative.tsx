import { useState, forwardRef, useRef, useMemo, type InputHTMLAttributes } from 'react'
import styles from './SelectCheckboxRelative.module.css'
import arrowDown from '@/shared/assets/images/chevron-down.svg'
import { Checkbox } from '../Checkbox'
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

interface SelectCheckboxRelativeProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  placeholder?: string
  subPlaceholder?: string
  error?: string
  options: ReadonlyArray<OptionType>
  className?: string
  value?: string[]
  onChange?: (value: string[]) => void
  label?: string
  subLabel?: string
  labelMargin: number
  height: number
  itemMargin: number
}

export const SelectCheckboxRelative = forwardRef<HTMLInputElement, SelectCheckboxRelativeProps>(
  (
    {
      options,
      error,
      value,
      onChange,
      label,
      subLabel,
      placeholder,
      subPlaceholder,
      labelMargin,
      height,
      itemMargin,
    },
    ref,
  ) => {
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
    // const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null)

    const selectedSubcategory = value ?? []

    const [isCategoryOpen, setIsCategoryOpen] = useState(false)
    const [isSubcategoryOpen, setIsSubcategoryOpen] = useState(false)
    const rootRefCategory = useRef<HTMLDivElement>(null)
    const rootRefSubcategory = useRef<HTMLDivElement>(null)

    useOutsideClickClose({
      isOpen: isCategoryOpen,
      rootRef: rootRefCategory,
      onChange: setIsCategoryOpen,
    })

    useOutsideClickClose({
      isOpen: isSubcategoryOpen,
      rootRef: rootRefSubcategory,
      onChange: setIsSubcategoryOpen,
    })
    const findCategory = (key: string | null) =>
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
      if (onChange) {
        onChange([])
      }
      setSelectedCategory(key)
      setIsCategoryOpen(false)
    }

    const handleSubcategoryCheckbox = (key: string) => {
      const resolvedCategoryKey = resolveCategoryFromSubcategory(key)
      if (resolvedCategoryKey && resolvedCategoryKey !== selectedCategory) {
        setSelectedCategory(resolvedCategoryKey)
      }

      if (value && onChange) {
        let nextValue: string[]
        if (value.includes(key)) {
          nextValue = value.filter((v) => v !== key)
        } else {
          nextValue = [...value, key]
        }
        onChange(nextValue)
      }
    }

    const selectedCategoryLabel = selectedCategory
      ? options.find((o) => o.key === selectedCategory)?.label
      : ''
    const selectedSubcategoryLabel = selectedSubcategory
      ? getSubcategoriesForCategory().filter((s) => selectedSubcategory.includes(s.key))
      : []

    return (
      <div className={styles.categories}>
        {label && (
          <label style={{ marginBottom: labelMargin }} className={styles.label}>
            {label}
          </label>
        )}
        <div style={{ marginBottom: itemMargin }} className={styles.wrapper} ref={rootRefCategory}>
          <div className={styles.inputWrapper}>
            <div
              onClick={() => setIsCategoryOpen((statusOpen) => !statusOpen)}
              className={`${styles.inputMimic} ${isCategoryOpen ? `${styles.open}` : ''}`}
              style={{ height: height }}
            >
              <>
                {selectedCategoryLabel && (
                  <span className={styles.chip}>{selectedCategoryLabel}</span>
                )}

                {!selectedCategoryLabel && <span className={styles.preChip}>{placeholder}</span>}
              </>
              <img
                src={arrowDown}
                alt="раскрыть список"
                className={`${styles.arrow} ${isCategoryOpen ? `${styles.open}` : ''}`}
              />
            </div>
            {isCategoryOpen && (
              <div
                className={`${styles.listOptionsWrapper} ${isCategoryOpen ? `${styles.open}` : ''}`}
              >
                <div className={styles.listOptions}>
                  {options.map((opt) => (
                    <label key={opt.key} className={styles.categoryLabel}>
                      <Checkbox
                        checked={selectedCategory === opt.key}
                        onChange={() => handleCategoryCheckbox(opt.key)}
                        label={opt.label}
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {subLabel && (
          <label style={{ marginBottom: labelMargin }} className={styles.label}>
            {subLabel}
          </label>
        )}
        <div className={styles.wrapper} ref={rootRefSubcategory}>
          <div style={{ marginBottom: itemMargin }} className={styles.inputWrapper}>
            <div
              onClick={() => setIsSubcategoryOpen((statusOpen) => !statusOpen)}
              className={`${styles.inputMimic} ${isSubcategoryOpen ? `${styles.open}` : ''}`}
              style={{ height: height }}
            >
              {selectedSubcategoryLabel.length === 0 ? (
                <span className={styles.preChip}>{subPlaceholder}</span>
              ) : (
                <>
                  {selectedSubcategoryLabel.slice(0, 2).map((sub) => (
                    <span key={sub.key} className={styles.chip}>
                      {sub.label}
                    </span>
                  ))}

                  {selectedSubcategoryLabel.length > 2 && (
                    <span className={styles.chip}>+{selectedSubcategoryLabel.length - 2}</span>
                  )}
                </>
              )}

              <img
                src={arrowDown}
                alt="раскрыть список"
                className={`${styles.arrow} ${isSubcategoryOpen ? `${styles.open}` : ''}`}
              />
            </div>
          </div>
          {isSubcategoryOpen && (
            <div
              className={`${styles.listOptionsWrapper} ${isSubcategoryOpen ? `${styles.open}` : ''}`}
            >
              <div className={styles.listOptions}>
                {(selectedCategory ? getSubcategoriesForCategory() : allSubcategory).map((sub) => (
                  <label key={sub.key} className={styles.categoryLabel}>
                    <Checkbox
                      checked={selectedSubcategory.includes(sub.key)}
                      onChange={() => handleSubcategoryCheckbox(sub.key)}
                      label={sub.label}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
          {error && <span className={styles.errorText}>{error}</span>}
        </div>
      </div>
    )
  },
)

SelectCheckboxRelative.displayName = 'SelectCheckboxRelative'

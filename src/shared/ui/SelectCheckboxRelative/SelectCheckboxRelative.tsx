import { useState, forwardRef, useRef, useMemo, type InputHTMLAttributes } from 'react'
import styles from './SelectCheckboxRelative.module.css'
import arrowDown from '@/shared/assets/images/chevron-down.svg'
import { Checkbox } from '../Checkbox'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'

type TMode = 'singleSub' | 'multipleSub'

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

type TValue = {
  category: string,
  subCategory: string[],
}

interface SelectCheckboxRelativeProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  placeholder?: string
  subPlaceholder?: string
  categoryError?: string;
  subCategoryError?: string;
  options: ReadonlyArray<OptionType>
  className?: string
  value?: TValue
  onChange?: (value: TValue) => void
  label?: string
  subLabel?: string
  labelMargin: number
  height: number
  itemMargin: number
  mode: TMode
}

export const SelectCheckboxRelative = forwardRef<HTMLInputElement, SelectCheckboxRelativeProps>(
  (
    {
      options,
      categoryError,
      subCategoryError,
      value,
      onChange,
      label,
      subLabel,
      placeholder,
      subPlaceholder,
      labelMargin,
      height,
      itemMargin,
      mode
    },
    ref,
  ) => {

    const selectedCategory = value?.category ?? ''
    const selectedSubcategory = value?.subCategory ?? []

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
        onChange({ category: key, subCategory: [] })
      }
      setIsCategoryOpen(false)
    }

    const handleSubcategoryCheckbox = (key: string) => {
      const resolvedCategoryKey = resolveCategoryFromSubcategory(key)
      const newCategory = resolvedCategoryKey ?? selectedCategory

      let nextSubCategories: string[]
      if (mode === 'singleSub') {
        nextSubCategories = [key]
      } else {
        if (selectedSubcategory.includes(key)) {
          nextSubCategories = selectedSubcategory.filter((v) => v !== key)
        } else {
          nextSubCategories = [...selectedSubcategory, key]
        }
      }

      if (onChange) {
        onChange({
          category: newCategory,
          subCategory: nextSubCategories,
        })
      }
    }

    const selectedCategoryLabel = selectedCategory
      ? options.find((o) => o.key === selectedCategory)?.label
      : ''
    const selectedSubcategoryLabel = selectedSubcategory
      ? getSubcategoriesForCategory().filter((s) => selectedSubcategory.includes(s.key))
      : []

    return (
      <div ref={ref} className={styles.categories}>
        {label && (
          <label style={{ marginBottom: labelMargin }} className={styles.label}>
            {label}
          </label>
        )}
        <div style={{ marginBottom: itemMargin }} className={styles.wrapper} ref={rootRefCategory}>
          <div className={styles.inputWrapper}>
            <div
              onClick={() => setIsCategoryOpen((statusOpen) => !statusOpen)}
              onKeyDown={(e) => {
                // тут только Enter/Space - как у обычного select'а, стрелки не сделал
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setIsCategoryOpen((statusOpen) => !statusOpen)
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isCategoryOpen}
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
          {categoryError && <span className={styles.errorText}>{categoryError}</span>}
        </div>

        {subLabel && (
          <label style={{ marginBottom: labelMargin }} className={styles.label}>
            {subLabel}
          </label>
        )}
        <div style={{ marginBottom: itemMargin }} className={styles.wrapper} ref={rootRefSubcategory}>
          <div className={styles.inputWrapper}>
            <div
              onClick={() => setIsSubcategoryOpen((statusOpen) => !statusOpen)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setIsSubcategoryOpen((statusOpen) => !statusOpen)
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={isSubcategoryOpen}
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
          {subCategoryError && <span className={styles.errorText}>{subCategoryError}</span>}
        </div>
      </div>
    )
  },
)

SelectCheckboxRelative.displayName = 'SelectCheckboxRelative'

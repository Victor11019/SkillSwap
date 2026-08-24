import { useRef, RefObject } from 'react'
import { CATEGORIES } from '@/shared/lib/categories'
import styles from './SkillsFlyout.module.css'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'
import { CategoryIcon } from '../CategoryIcon'

type Placement = 'under-header' | 'above-footer'

interface SkillsFlyoutProps {
  isOpen: boolean
  onClose: () => void
  anchorRef: RefObject<HTMLAnchorElement | HTMLButtonElement>
  placement?: Placement
}

export const SkillsFlyout = ({
  isOpen,
  onClose,
  anchorRef,
  placement = 'under-header',
}: SkillsFlyoutProps) => {
  const flyoutRef = useRef<HTMLDivElement>(null)

  useOutsideClickClose({
    isOpen,
    rootRef: flyoutRef,
    onChange: onClose,
    anchorRef,
  })

  if (!isOpen) return null

  const positionClass = placement === 'above-footer' ? styles.aboveFooter : styles.underHeader

  return (
    <div
      ref={flyoutRef}
      className={`${styles.flyout} ${positionClass}`}
      aria-label="Все навыки"
      role="menu"
    >
      {CATEGORIES.map((cat) => {
        return (
          <div key={cat.key} className={styles.skillscategoryWrapper}>
            <div className={styles.skillsHeader}>
              <div
                className={styles.skillsHeaderMarker}
                style={{ backgroundColor: cat.color || '#fff' }}
              >
                <CategoryIcon category={cat.key} />
              </div>
              <span className={styles.skillsCategoryTitle}>{cat.label}</span>
            </div>
            <ul className={styles.skillsList}>
              {cat.subcategories.map((sub) => (
                <li key={sub.key} className={styles.skillsSubcategory}>
                  {sub.label}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

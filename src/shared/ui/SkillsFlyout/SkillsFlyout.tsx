import { useRef, RefObject } from 'react'
import { useNavigate } from 'react-router-dom'
import { CATEGORIES, type SubcategoryKey } from '@/shared/lib/categories'
import { ROUTES } from '@/shared/lib/constants'
import { useAppDispatch } from '@/store/hooks'
import { setCategoryFilter, setTypeFilter } from '@/widgets/Filters/FiltersSlice'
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
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  useOutsideClickClose({
    isOpen,
    rootRef: flyoutRef,
    onChange: onClose,
    anchorRef,
  })

  if (!isOpen) return null

  const positionClass = placement === 'above-footer' ? styles.aboveFooter : styles.underHeader

  // клик по пункту меню — открыть каталог уже отфильтрованным по этой
  // категории/подкатегории, а не просто закрыть флайаут.
  // type тоже ставим в wantToTeach: без этого fetchCatalogSkills матчит
  // subcategories по OR "учит ЭТОМУ" || "хочет научиться ЭТОМУ" (см. api/catalog.ts) -
  // и клик по «Английский» в шапке подтягивал бы и тех, кто просто хочет
  // выучить английский, а не только тех, кто реально его преподаёт
  function goToCatalog(subKeys: SubcategoryKey[]) {
    dispatch(setCategoryFilter(subKeys))
    dispatch(setTypeFilter('wantToTeach'))
    navigate(ROUTES.HOME)
    onClose()
  }

  return (
    <div
      ref={flyoutRef}
      className={`${styles.flyout} ${positionClass}`}
      aria-label="Все навыки"
      role="menu"
    >
      {CATEGORIES.map((cat) => {
        const subKeys = cat.subcategories.map((sub) => sub.key)

        return (
          <div key={cat.key} className={styles.skillscategoryWrapper}>
            <button
              type="button"
              className={styles.skillsHeader}
              role="menuitem"
              onClick={() => goToCatalog(subKeys)}
            >
              <div
                className={styles.skillsHeaderMarker}
                style={{ backgroundColor: cat.color || '#fff' }}
              >
                <CategoryIcon category={cat.key} />
              </div>
              <span className={styles.skillsCategoryTitle}>{cat.label}</span>
            </button>
            <ul className={styles.skillsList}>
              {cat.subcategories.map((sub) => (
                <li key={sub.key}>
                  <button
                    type="button"
                    className={styles.skillsSubcategory}
                    role="menuitem"
                    onClick={() => goToCatalog([sub.key])}
                  >
                    {sub.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

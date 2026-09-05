import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useState, useEffect, useCallback, useRef } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import { fetchSkillById } from '@/api/skills'
import { fetchUserById } from '@/api/users'
import { fetchCatalogSkills, type CatalogItem } from '@/api/catalog'
import type { Skill } from '@/entities/skill/model/types'
import type { User } from '@/entities/user/model/types'
import { CATEGORIES, getCategoryBySubcategory } from '@/shared/lib/categories'
import { AuthorBlock } from '@/widgets/AuthorBlock'
import { SkillTag } from '@/shared/ui/SkillTag'
import { SkillCard } from '@/widgets/SkillCard'
import { Button } from '@/shared/ui/Button'
import { Like } from '@/shared/ui/Like'
import { Toast } from '@/shared/ui/Toast'
import styles from './SkillPage.module.css'
import { Gallery } from '@/widgets/Gallery'
import { ensureMockAuthUser, isRealAuth } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import { toggleFavorite, applyFavoriteOverride } from '@/entities/user/model/favoriteOverrides'
// #90: уведомление автору навыка по клику «Предложить обмен»
import { createNotification } from '@/entities/notification/model/notifications'
// #89: создание заявки на обмен + защита от повторной отправки
import { createRequest, hasRequest } from '@/entities/request/model/requests'
import shareIcon from './share.svg'
import moreIcon from './more.svg'

export default function SkillPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [skill, setSkill] = useState<Skill | null>(null)
  const [skillLoading, setSkillLoading] = useState(true)

  const [author, setAuthor] = useState<User | null>(null)
  const [authorLoading, setAuthorLoading] = useState(true)

  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const [similar, setSimilar] = useState<CatalogItem[]>([])

  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // #89: уже отправленная заявка на этот навык от текущего пользователя
  const [hasProposed, setHasProposed] = useState(false)

  // Состояние для выпадающего меню
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const [similarRef, similarApi] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps' })
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

  const onSimilarSelect = useCallback(() => {
    if (!similarApi) return
    setCanScrollPrev(similarApi.canScrollPrev())
    setCanScrollNext(similarApi.canScrollNext())
  }, [similarApi])

  useEffect(() => {
    if (!similarApi) return
    onSimilarSelect()
    similarApi.on('select', onSimilarSelect)
    similarApi.on('reInit', onSimilarSelect)
    return () => {
      similarApi.off('select', onSimilarSelect)
      similarApi.off('reInit', onSimilarSelect)
    }
  }, [similarApi, onSimilarSelect])

  useEffect(() => {
    if (!id) return

    fetchSkillById(id).then((result) => {
      setSkill(result ?? null)
      setSkillLoading(false)
    })
  }, [id])

  useEffect(() => {
    if (!skill) return

    fetchUserById(skill.authorId).then((result) => {
      setAuthor(result ?? null)
      setAuthorLoading(false)
    })
  }, [skill])

  useEffect(() => {
    const authUser = ensureMockAuthUser()
    fetchUserById(authUser.id).then((found) => {
      setCurrentUser(found ? applyFavoriteOverride(found) : null)
    })
  }, [])

  useEffect(() => {
    if (!skill) return

    fetchCatalogSkills({ subcategories: [skill.subcategory], pageSize: 5 }).then((result) => {
      setSimilar(result.items.filter((item) => item.skill.id !== skill.id))
    })
  }, [skill])

  // #89: если заявка на этот навык уже отправлена — кнопка сразу неактивна
  useEffect(() => {
    if (!skill || !currentUser) return
    setHasProposed(hasRequest(skill.id, currentUser.id))
  }, [skill, currentUser])

   // Закрытие меню при клике вне его области
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleFavoriteClick = () => {
    if (!currentUser || !skill) return
    const updatedFavoriteIds = toggleFavorite(currentUser.id, skill.id, currentUser.favoriteIds)
    setCurrentUser({ ...currentUser, favoriteIds: updatedFavoriteIds })
  }

  const handleShareClick = () => {
    navigator.clipboard.writeText(window.location.href)
    setToastMessage('Ссылка скопирована')
    setIsMenuOpen(false)
  }

  const handleProposeClick = () => {
    if (!isRealAuth()) {
      navigate(ROUTES.LOGIN, { state: { from: location } })
      return
    }

    if (!skill || !currentUser) return
    // #89: повторный клик (например, второй таб) не создаёт вторую заявку
    if (hasRequest(skill.id, currentUser.id)) return

    createRequest(skill.id, currentUser.id, skill.authorId)
    setHasProposed(true)

    // моковый обмен: реального подтверждения от второго участника не будет
    // #90: плюс уведомление автору навыка, чтобы он увидел предложение в панели уведомлений
    createNotification(skill.authorId, `${currentUser.name} предложил(а) обмен на «${skill.title}»`, skill.id)
    setToastMessage('Предложение отправлено')
  }

  // Обработчики для пунктов выпадающего меню
  const handleComplainClick = () => {
    setIsMenuOpen(false)
    // Заглушка для жалобы
    setToastMessage('Функция «Пожаловаться» в разработке')
  }

  const handleWriteAuthorClick = () => {
    setIsMenuOpen(false)
    // Заглушка для написания автору
    setToastMessage('Функция «Написать автору» в разработке')
  }

  if (skillLoading)
    return (
      <main className={styles.page}>
        <p className={styles.status}>Загрузка...</p>
      </main>
    )

  if (!skill)
    return (
      <main className={styles.page}>
        <p className={styles.status}>Навык не найден</p>
      </main>
    )

  const skillCategory = getCategoryBySubcategory(skill.subcategory)
  const categoryData = CATEGORIES.find((c) => c.key === skillCategory)
  const subcategoryLabel = categoryData?.subcategories.find((s) => s.key === skill.subcategory)?.label

  const visibleWantToLearn = author?.subcategoriesWantToLearn[0]
  const hiddenWantToLearnCount = (author?.subcategoriesWantToLearn.length ?? 0) - 1

  return (
    <main className={styles.page}>
      <div className={styles.pageInner}>
        <div className={styles.cards}>
          <aside className={styles.authorCard}>
            {authorLoading ? (
              <p className={styles.status}>Загрузка автора...</p>
            ) : (
              author && (
                <>
                  <AuthorBlock
                    name={author.name}
                    avatarUrl={author.avatarUrl}
                    city={author.city}
                    birthDate={author.birthDate}
                    bio={author.bio}
                    variant="full"
                  />

                  <div className={styles.authorSection}>
                    <h3 className={styles.authorSectionTitle}>Может научить</h3>
                    <div className={styles.authorTags}>
                      <SkillTag
                        title="card"
                        category={skillCategory}
                        subCategory={skill.subcategory}
                        label={skill.title}
                      />
                    </div>
                  </div>

                  {visibleWantToLearn && (
                    <div className={styles.authorSection}>
                      <h3 className={styles.authorSectionTitle}>Хочет научиться</h3>
                      <div className={styles.authorTags}>
                        <SkillTag
                          title="card"
                          category={getCategoryBySubcategory(visibleWantToLearn)}
                          subCategory={visibleWantToLearn}
                        />
                        {hiddenWantToLearnCount > 0 && (
                          <SkillTag title="more" count={hiddenWantToLearnCount} />
                        )}
                      </div>
                    </div>
                  )}
                </>
              )
            )}
          </aside>

          <div className={styles.contentCard}>
            <div className={styles.titleRow}>
              <h1 className={styles.title}>{skill.title}</h1>

              <div className={styles.actions}>
                <Like
                  active={currentUser?.favoriteIds.includes(skill.id) ?? false}
                  onClick={handleFavoriteClick}
                />

                <Button variant="icon" aria-label="Поделиться" onClick={handleShareClick}>
                  <img src={shareIcon} alt="" width={24} height={24} />
                </Button>

                {/* Выпадающее меню */}
                <div className={styles.menuContainer} ref={menuRef}>
                  <Button
                    variant="icon"
                    aria-label="Дополнительные действия"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                  >
                    <img src={moreIcon} alt="" width={24} height={24} />
                  </Button>

                  {isMenuOpen && (
                    <div className={styles.dropdownMenu}>
                      <button
                        className={styles.menuItem}
                        onClick={handleWriteAuthorClick}
                      >
                        <span className={styles.menuIcon}>✉️</span>
                        Написать автору
                      </button>
                      <button
                        className={`${styles.menuItem} ${styles.menuItemDanger}`}
                        onClick={handleComplainClick}
                      >
                        <span className={styles.menuIcon}>⚠️</span>
                        Пожаловаться
                      </button>
                      </div>
                    )}
                </div>
              </div>
            </div>

            <p className={styles.category}>
              {categoryData?.label} / {subcategoryLabel}
            </p>

            <div className={styles.body}>
              <div className={styles.textColumn}>
                <p className={styles.description}>{skill.description}</p>

                {/* #89: после отправки заявки кнопка неактивна и показывает статус */}
                <Button
                  variant={hasProposed ? 'secondary' : 'primary'}
                  className={styles.proposeButton}
                  onClick={handleProposeClick}
                  disabled={hasProposed}
                >
                  {hasProposed && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                      <path
                        d="M8 4.5V8L10.5 9.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                  {hasProposed ? 'Обмен предложен' : 'Предложить обмен'}
                </Button>
              </div>

              <Gallery images={skill.images} className={styles.gallery} />
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <section className={styles.similarSection}>
            <div className={styles.similarHeader}>
              <h2 className={styles.similarTitle}>Похожие предложения</h2>
            </div>

            <div className={styles.similarViewport} ref={similarRef}>
              <div className={styles.similarContainer}>
                {similar.slice(0, 4).map(({ skill: similarSkill, author: similarAuthor }) => (
                  <div key={similarSkill.id} className={styles.similarSlide}>
                    <SkillCard skill={similarSkill} author={similarAuthor} />
                  </div>
                ))}
              </div>
            </div>

            {canScrollPrev && (
              <button
                type="button"
                className={`${styles.similarNav} ${styles.similarNavPrev}`}
                onClick={() => similarApi?.scrollPrev()}
                aria-label="Предыдущие предложения"
              >
                ‹
              </button>
            )}

            {canScrollNext && (
              <button
                type="button"
                className={`${styles.similarNav} ${styles.similarNavNext}`}
                onClick={() => similarApi?.scrollNext()}
                aria-label="Следующие предложения"
              >
                ›
              </button>
            )}
          </section>
        )}
      </div>

      {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
    </main>
  )
}

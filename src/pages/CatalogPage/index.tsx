import { useEffect, useState } from 'react'
import { Filters } from '@/widgets/Filters'
import styles from './CatalogPage.module.css'
import { Button } from '@/shared/ui/Button'
import { CardSection } from '@/shared/ui/CardSection'
// ИЗМЕНЕНО: импорт SkillCard больше не нужен, CardSection рендерит сам
// import { SkillCard } from '@/widgets/SkillCard'
import { useAppSelector } from '@/store/hooks'
import { fetchUserById } from '@/api/users'
import { ensureMockAuthUser } from '@/features/auth/model/authUtils'
import { applyFavoriteOverride, toggleFavorite } from '@/entities/user/model/favoriteOverrides'
import type { User } from '@/entities/user/model/types'
import type { Skill } from '@/entities/skill/model/types'
import { useCatalogPagination } from './model/useCatalogPagination'
import { getIncomingRequests } from '@/entities/request/model/requests'
import { selectActiveFiltersCount } from '@/widgets/Filters/FiltersSlice'

// временный стаб для секций, которые пока не подключены к реальным данным
// (Популярное / Новое / Рекомендуем — отдельная задача, вне рамок #96)
// ИЗМЕНЕНО: массив навыков с уникальными id (чтобы избежать дублирования ключей)
const stubAuthor: User[] = [
  {
    id: 'user-1',
    name: 'Анна Смирнова',
    email: 'anna.smirnova@example.com',
    avatarUrl: '/imgUsers/female/avatar-1.png',
    createdAt: '2024-07-01T08:00:00Z',
    city: 'moscow',
    gender: 'female',
    bio: 'Преподаватель английского и подготовки к экзаменам. Люблю путешествия и чтение.',
    subcategoriesWantToLearn: ['time-management', 'personal-growth'],
    birthDate: '1998-01-01',
    likesCount: 50,
    favoriteIds: [],
  },
  {
    id: 'user-2',
    name: 'Дмитрий Петров',
    email: 'dmitry.petrov@example.com',
    avatarUrl: '/imgUsers/male/avatar-1.png',
    createdAt: '2024-07-03T10:30:00Z',
    city: 'spb',
    gender: 'male',
    bio: 'Менеджер проектов. Помогаю командам выстраивать процессы и достигать целей.',
    subcategoriesWantToLearn: ['project-management', 'entrepreneurship'],
    birthDate: '1992-02-02',
    likesCount: 37,
    favoriteIds: ['skill-9', 'skill-16'],
  },
  {
    id: 'user-3',
    name: 'Елена Козлова',
    email: 'elena.kozlova@example.com',
    avatarUrl: '/imgUsers/female/avatar-2.png',
    createdAt: '2024-07-10T09:15:00Z',
    city: 'novosibirsk',
    gender: 'female',
    bio: 'Фотограф и преподаватель основ фотографии. Люблю снимать городские пейзажи.',
    subcategoriesWantToLearn: ['video-editing', 'drawing'],
    birthDate: '2001-03-03',
    likesCount: 74,
    favoriteIds: ['skill-10', 'skill-17', 'skill-24'],
  },
  {
    id: 'user-4',
    name: 'Игорь Волков',
    email: 'igor.volkov@example.com',
    avatarUrl: '/imgUsers/male/avatar-2.png',
    createdAt: '2024-07-15T14:20:00Z',
    city: 'ekaterinburg',
    gender: 'male',
    bio: 'Инструктор по йоге и медитации. Помогаю находить баланс между работой и отдыхом.',
    subcategoriesWantToLearn: ['mindfulness', 'mental-health'],
    birthDate: '1986-04-04',
    likesCount: 111,
    favoriteIds: [],
  },
  {
    id: 'user-5',
    name: 'Мария Иванова',
    email: 'maria.ivanova@example.com',
    avatarUrl: '/imgUsers/female/avatar-3.png',
    createdAt: '2024-07-20T11:00:00Z',
    city: 'kazan',
    gender: 'female',
    bio: 'Специалист по маркетингу и контент‑стратегиям. Помогаю брендам выстраивать коммуникации.',
    subcategoriesWantToLearn: ['marketing', 'repair'],
    birthDate: '1995-05-05',
    likesCount: 148,
    favoriteIds: ['skill-12'],
  },
  {
    id: 'user-6',
    name: 'Сергей Николаев',
    email: 'sergey.nikolaev@example.com',
    avatarUrl: '/imgUsers/male/avatar-3.png',
    createdAt: '2024-07-25T13:45:00Z',
    city: 'nizhny-novgorod',
    gender: 'male',
    bio: 'Тренер по продажам. Учу работать с возражениями и закрывать сделки.',
    subcategoriesWantToLearn: ['cleaning', 'yoga'],
    birthDate: '1989-06-06',
    likesCount: 55,
    favoriteIds: ['skill-13', 'skill-20'],
  },
  {
    id: 'user-7',
    name: 'Артём Ковалёв',
    email: 'user1@skillswap.mock',
    avatarUrl: '/imgUsers/allusers/user-7.png',
    createdAt: '2026-01-12T09:24:00.000Z',
    city: 'moscow',
    gender: 'male',
    bio: 'Собираю механические клавиатуры, дома их уже шесть. По работе постоянно вишу на созвонах с клиентами и к вечеру говорить не хочется совсем.',
    birthDate: '1999-01-01',
    subcategoriesWantToLearn: ['work-life-balance', 'time-management'],
    likesCount: 42,
    favoriteIds: [],
  },
  {
    id: 'user-8',
    name: 'Марина Соловьёва',
    email: 'user2@skillswap.mock',
    avatarUrl: '/imgUsers/allusers/user-8.png',
    createdAt: '2026-01-15T18:03:00.000Z',
    city: 'spb',
    gender: 'female',
    bio: 'Веду небольшой книжный клуб по четвергам. Глотаю по книге в неделю, а пересказать через месяц не могу почти ничего.',
    birthDate: '1992-02-02',
    subcategoriesWantToLearn: ['speed-reading', 'learning-skills'],
    likesCount: 79,
    favoriteIds: ['skill-15', 'skill-22', 'skill-29', 'skill-36'],
  },
  {
    id: 'user-9',
    name: 'Денис Лаптев',
    email: 'user3@skillswap.mock',
    avatarUrl: '/imgUsers/allusers/user-9.png',
    createdAt: '2026-01-19T11:47:00.000Z',
    city: 'kazan',
    gender: 'male',
    bio: 'Пятнадцать лет в логистике, зимой повысили до руководителя отдела. Выяснилось, что люди управляются заметно хуже, чем таблицы.',
    birthDate: '1985-03-03',
    subcategoriesWantToLearn: ['team-management', 'coaching'],
    likesCount: 116,
    favoriteIds: ['skill-16'],
  },
]
const stubSkills: Skill[] = [
  {
    id: 'skill-1',
    title: 'Управление командой: базовые практики',
    description:
      'Как ставить задачи, давать обратную связь, мотивировать и выстраивать процессы в команде.',
    subcategory: 'team-management',
    tags: ['управление', 'команда', 'менеджмент', 'эффективность'],
    images: ['/imgSkills/skill-1/skill-1-1.png', '/imgSkills/skill-1/skill-1-2.png'],
    authorId: 'user-1',
    createdAt: '2024-08-10T10:00:00Z',
  },
  {
    id: 'skill-2',
    title: 'Английский для путешествий',
    description: 'Научу говорить на английском в поездках.',
    subcategory: 'english',
    tags: ['английский', 'путешествия'],
    images: ['/imgSkills/skill-2/skill-2-1.png'],
    authorId: 'user-1',
    createdAt: '2024-08-12T10:00:00Z',
  },
  {
    id: 'skill-3',
    title: 'Фотография на смартфон',
    description: 'Как делать крутые кадры на телефон.',
    subcategory: 'photography',
    tags: ['фото', 'смартфон'],
    images: ['/imgSkills/skill-3/skill-3-1.png'],
    authorId: 'user-1',
    createdAt: '2024-08-15T10:00:00Z',
  },
  {
    id: 'skill-4',
    title: 'Йога для начинающих',
    description: 'Базовые асаны и дыхательные практики.',
    subcategory: 'yoga',
    tags: ['йога', 'здоровье'],
    images: ['/imgSkills/skill-4/skill-4-1.png'],
    authorId: 'user-1',
    createdAt: '2024-08-18T10:00:00Z',
  },
  {
    id: 'skill-5',
    title: 'Основы фотографии: свет и композиция',
    description: 'Как работать со светом, строить композицию кадра, базовые настройки камеры.',
    subcategory: 'photography',
    tags: ['фотография', 'свет', 'композиция', 'камера'],
    images: ['/imgSkills/skill-5/skill-5-1.png', '/imgSkills/skill-5/skill-5-2.png'],
    authorId: 'user-1',
    createdAt: '2024-08-14T11:20:00Z',
  },
  {
    id: 'skill-6',
    title: 'Скорочтение и техники запоминания',
    description:
      'Приёмы скорочтения, концентрации и запоминания информации для эффективной учёбы и работы.',
    subcategory: 'speed-reading',
    tags: ['скорочтение', 'запоминание', 'обучение', 'продуктивность'],
    images: ['/imgSkills/skill-6/skill-6-1.png', '/imgSkills/skill-6/skill-6-2.png'],
    authorId: 'user-1',
    createdAt: '2024-08-15T16:45:00Z',
  },
  {
    id: 'skill-7',
    title: 'Таргетированная реклама: основы продвижения',
    description:
      'Как определить целевую аудиторию, подготовить рекламное объявление и оценить эффективность рекламной кампании.',
    subcategory: 'marketing',
    tags: ['маркетинг', 'реклама', 'таргетинг', 'продвижение'],
    images: ['/imgSkills/skill-7/skill-7-1.png', '/imgSkills/skill-7/skill-7-2.png'],
    authorId: 'user-1',
    createdAt: '2025-01-18T11:25:00Z',
  },
  {
    id: 'skill-8',
    title: 'Личный бренд в социальных сетях',
    description:
      'Как определить своё позиционирование, оформить профиль и создавать контент, который помогает развивать личный бренд.',
    subcategory: 'personal-brand',
    tags: ['личный бренд', 'соцсети', 'позиционирование', 'контент'],
    images: [
      '/imgSkills/skill-8/skill-8-1.png',
      '/imgSkills/skill-8/skill-8-2.png',
      '/imgSkills/skill-8/skill-8-3.png',
    ],
    authorId: 'user-1',
    createdAt: '2024-10-03T15:40:00Z',
  },
  {
    id: 'skill-9',
    title: 'Резюме, которое замечают рекрутеры',
    description:
      'Разбор структуры резюме, формулировок опыта и достижений, а также подготовка к первичному интервью.',
    subcategory: 'resume',
    tags: ['резюме', 'карьера', 'собеседование', 'поиск работы'],
    images: ['/imgSkills/skill-9/skill-9-1.png', '/imgSkills/skill-9/skill-9-2.png'],
    authorId: 'user-1',
    createdAt: '2026-02-14T09:10:00Z',
  },
]

// ИЗМЕНЕНО: заглушка теперь — массив данных, а не JSX-элементы
const stubCardData: Array<{ skill: Skill; author: User }> = stubSkills.map((skill, index) => ({
  skill,
  author: stubAuthor[index],
}))

// ЗАКОММЕНТИРОВАЛА потому что это старая заглушка (она не подходит для CardSection)
// const stubCardList = [1, 2, 3, 4].map((key) => (
//   <SkillCard key={key} author={stubAuthor} skill={stubSkill} />
// ))

export default function CatalogPage() {
  const filters = useAppSelector((state) => state.filters)
  const { items, total, isInitialLoading, isLoadingMore, error, hasMore, loadMoreTriggerRef } =
    useCatalogPagination(filters)

  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [requestBanners, setRequestBanners] = useState<
    Array<{ id: string; senderName: string; skillId: string }>
  >([])

  useEffect(() => {
    const authUser = ensureMockAuthUser()
    fetchUserById(authUser.id).then((found) => {
      setCurrentUser(found ? applyFavoriteOverride(found) : null)
    })
  }, [])

  useEffect(() => {
    if (!currentUser) {
      return
    }

    const pendingRequests = getIncomingRequests(currentUser.id).filter(
      (request) => request.status === 'pending',
    )

    Promise.all(
      pendingRequests.map(async (request) => {
        try {
          const sender = await fetchUserById(request.fromUserId)

          return {
            id: request.id,
            senderName: sender?.name.split(' ')[0] ?? 'Пользователь',
            skillId: request.skillId,
          }
        } catch {
          return {
            id: request.id,
            senderName: 'Пользователь',
            skillId: request.skillId,
          }
        }
      }),
    ).then(setRequestBanners)
  }, [currentUser])

  // ИЗМЕНЕНО: функция теперь принимает skillId напрямую (без замыканий)
  const handleFavoriteClick = (skillId: string) => {
    if (!currentUser) return
    const updatedFavoriteIds = toggleFavorite(currentUser.id, skillId, currentUser.favoriteIds)
    setCurrentUser({ ...currentUser, favoriteIds: updatedFavoriteIds })
  }

  // ИЗМЕНЕНО: cardList — только данные, без onFavoriteClick (он теперь передаётся через пропс CardSection)
  const [isSorted, setIsSorted] = useState(false)
  const cardList = items.map(({ skill, author }) => ({
    skill,
    author,
    isFavorite: currentUser?.favoriteIds.includes(skill.id) ?? false,
    requestSenderName: requestBanners.find((request) => request.skillId === skill.id)?.senderName,
  }))
  const sortSectionHandler = () => {
    setIsSorted(prev => !prev)
  }

  // ИЗМЕНЕНО: для заглушек тоже формируем массив с isFavorite и onFavoriteClick (пока неактивны)
    // ИЗМЕНЕНО: для заглушек тоже убран onFavoriteClick
  const stubCardListWithFavorites = stubCardData.map((item) => ({
    ...item,
    isFavorite: false,
  }))

  const filteredSection = useAppSelector((state) => selectActiveFiltersCount(state.filters)) > 0
  const [quantity, setQuantity] = useState({
    popular: 3,
    new: 3
  })
  const viewAllHandler = (title: string) => {
    switch (title) {
      case 'popular':
        setQuantity(prev => ({
          ...prev,
          popular: stubCardListWithFavorites.length
        }))
        break;
      case 'new':
        setQuantity(prev => ({
          ...prev,
          new: stubCardListWithFavorites.length
        }))
        break;
    }
  }

  return (
    <>
      <main className={styles.main}>
        <aside className={styles.aside}>
          <Filters />
        </aside>
        <div className={styles.sectionContainer}>
          {filteredSection && <div className={styles.catalogResults}>
            {isInitialLoading ? (
              <p className={styles.loader} role="status">
                Загрузка…
              </p>
            ) : (
              <>
                <CardSection
                  title={`Подходящие предложения: ${total}`}
                  // теперь массив данных
                  cardList={isSorted ? cardList.sort((a, b) => new Date(b.skill.createdAt).getTime() - new Date(a.skill.createdAt).getTime()) : cardList}
                  cardQuantity={cardList.length}
                  // ИЗМЕНЕНО: передаём общий колбэк onFavoriteClick
                  onFavoriteClick={handleFavoriteClick}
                >
                  <Button variant="secondary" onClick={sortSectionHandler}>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10.5636 7.82219C10.3881 7.82219 10.2125 7.75755 10.074 7.61898L7.12706 4.67207L4.18015 7.61898C3.91225 7.88688 3.46883 7.88688 3.20093 7.61898C2.93302 7.35108 2.93302 6.90766 3.20093 6.63976L6.63748 3.20321C6.76681 3.07388 6.9423 3 7.12706 3C7.31182 3 7.48737 3.07388 7.6167 3.20321L11.0532 6.63976C11.3211 6.90766 11.3211 7.35108 11.0532 7.61898C10.9146 7.75755 10.7391 7.82219 10.5636 7.82219Z"
                        fill="#253017"
                      />
                      <path
                        d="M7.12669 21.014C6.74793 21.014 6.43384 20.6999 6.43384 20.3212V3.69285C6.43384 3.31409 6.74793 3 7.12669 3C7.50544 3 7.81953 3.31409 7.81953 3.69285V20.3212C7.81953 20.6999 7.50544 21.014 7.12669 21.014Z"
                        fill="#253017"
                      />
                      <path
                        d="M16.8729 21.0133C16.6882 21.0133 16.5126 20.9394 16.3833 20.8101L12.9468 17.3735C12.6789 17.1056 12.6789 16.6622 12.9468 16.3943C13.2147 16.1264 13.6581 16.1264 13.926 16.3943L16.8729 19.3412L19.8198 16.3943C20.0877 16.1264 20.5311 16.1264 20.799 16.3943C21.0669 16.6622 21.0669 17.1056 20.799 17.3735L17.3625 20.8101C17.2332 20.9394 17.0484 21.0133 16.8729 21.0133Z"
                        fill="#253017"
                      />
                      <path
                        d="M16.8637 21.014C16.485 21.014 16.1709 20.6999 16.1709 20.3212V3.69285C16.1709 3.31409 16.485 3 16.8637 3C17.2425 3 17.5566 3.31409 17.5566 3.69285V20.3212C17.5566 20.6999 17.2517 21.014 16.8637 21.014Z"
                        fill="#253017"
                      />
                    </svg>
                    Сначала новые
                  </Button>
                </CardSection>

                {hasMore && !error && (
                  <div ref={loadMoreTriggerRef} className={styles.loadMoreTrigger}>
                    {isLoadingMore && (
                      <p className={styles.loader} role="status">
                        Загружаем ещё…
                      </p>
                    )}
                  </div>
                )}

                {error && <p role="alert">{error}</p>}
              </>
            )}
          </div>}

          {/* ИЗМЕНЕНО: используем stubCardListWithFavorites вместо stubCardList */}
          {!filteredSection && <>
            <CardSection title="Популярное" cardList={[...stubCardListWithFavorites].sort((a, b) => b.author.likesCount - a.author.likesCount)} cardQuantity={quantity.popular}>
              <Button variant="secondary" onClick={() => viewAllHandler('popular')}>
                Смотреть все
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8.68983 20C8.51449 20 8.33915 19.9354 8.20072 19.797C7.93309 19.5293 7.93309 19.0864 8.20072 18.8187L14.2177 12.8017C14.6607 12.3588 14.6607 11.6389 14.2177 11.196L8.20072 5.17895C7.93309 4.91132 7.93309 4.46835 8.20072 4.20072C8.46835 3.93309 8.91132 3.93309 9.17895 4.20072L15.196 10.2177C15.6666 10.6884 15.9342 11.3252 15.9342 11.9988C15.9342 12.6725 15.6758 13.3093 15.196 13.78L9.17895 19.797C9.04052 19.9262 8.86518 20 8.68983 20Z"
                    fill="#253017"
                  />
                </svg>
              </Button>
            </CardSection>

            <CardSection title="Новое" cardList={[...stubCardListWithFavorites].sort((a, b) => new Date(b.skill.createdAt).getTime() - new Date(a.skill.createdAt).getTime())} cardQuantity={quantity.new}>
              <Button variant="secondary" onClick={() => viewAllHandler('new')}>
                Смотреть все
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8.68983 20C8.51449 20 8.33915 19.9354 8.20072 19.797C7.93309 19.5293 7.93309 19.0864 8.20072 18.8187L14.2177 12.8017C14.6607 12.3588 14.6607 11.6389 14.2177 11.196L8.20072 5.17895C7.93309 4.91132 7.93309 4.46835 8.20072 4.20072C8.46835 3.93309 8.91132 3.93309 9.17895 4.20072L15.196 10.2177C15.6666 10.6884 15.9342 11.3252 15.9342 11.9988C15.9342 12.6725 15.6758 13.3093 15.196 13.78L9.17895 19.797C9.04052 19.9262 8.86518 20 8.68983 20Z"
                    fill="#253017"
                  />
                </svg>
              </Button>
            </CardSection>

            <div className={styles.catalogResults}>
              <>
                <CardSection title="Рекомендуем" cardList={stubCardListWithFavorites} cardQuantity={stubCardListWithFavorites.length} />
                {hasMore && !error && (
                  <div ref={loadMoreTriggerRef} className={styles.loadMoreTrigger}>
                    {isLoadingMore && (
                      <p className={styles.loader} role="status">
                        Загружаем ещё…
                      </p>
                    )}
                  </div>
                )}
                {error && <p role="alert">{error}</p>}
              </>
            </div>
          </>}
        </div>
      </main>
    </>
  )
}

export const CATEGORIES = [
  {
    key: 'business',
    label: 'Бизнес и карьера',
    color: '#eee7f7',
    subcategories: [
      { key: 'team-management', label: 'Управление командой' },
      { key: 'marketing', label: 'Маркетинг и реклама' },
      { key: 'sales', label: 'Продажи и переговоры' },
      { key: 'personal-brand', label: 'Личный бренд' },
      { key: 'resume', label: 'Резюме и собеседование' },
      { key: 'time-management', label: 'Тайм-менеджмент' },
      { key: 'project-management', label: 'Проектное управление' },
      { key: 'entrepreneurship', label: 'Предпринимательство' },
    ],
  },
  {
    key: 'creativity',
    label: 'Творчество и искусство',
    color: '#f7e7f2',
    subcategories: [
      { key: 'drawing', label: 'Рисование и иллюстрация' },
      { key: 'photography', label: 'Фотография' },
      { key: 'video-editing', label: 'Видеомонтаж' },
      { key: 'music', label: 'Музыка и звук' },
      { key: 'acting', label: 'Актёрское мастерство' },
      { key: 'creative-writing', label: 'Креативное письмо' },
      { key: 'art-therapy', label: 'Арт-терапия' },
      { key: 'decor-diy', label: 'Декор и DIY' },
    ],
  },
  {
    key: 'languages',
    label: 'Иностранные языки',
    color: '#ebe5c5',
    subcategories: [
      { key: 'english', label: 'Английский' },
      { key: 'french', label: 'Французский' },
      { key: 'spanish', label: 'Испанский' },
      { key: 'german', label: 'Немецкий' },
      { key: 'chinese', label: 'Китайский' },
      { key: 'japanese', label: 'Японский' },
      { key: 'exam-prep', label: 'Подготовка к экзаменам (IELTS, TOEFL)' },
    ],
  },
  {
    key: 'education',
    label: 'Образование и развитие',
    color: '#e7f2f6',
    subcategories: [
      { key: 'personal-growth', label: 'Личностное развитие' },
      { key: 'learning-skills', label: 'Навыки обучения' },
      { key: 'cognitive', label: 'Когнитивные техники' },
      { key: 'speed-reading', label: 'Скорочтение' },
      { key: 'teaching', label: 'Навыки преподавания' },
      { key: 'coaching', label: 'Коучинг' },
    ],
  },
  {
    key: 'health',
    label: 'Здоровье и лайфстайл',
    color: '#e9f7e7',
    subcategories: [
      { key: 'yoga', label: 'Йога и медитация' },
      { key: 'nutrition', label: 'Питание и ЗОЖ' },
      { key: 'mental-health', label: 'Ментальное здоровье' },
      { key: 'mindfulness', label: 'Осознанность' },
      { key: 'fitness', label: 'Физические тренировки' },
      { key: 'sleep', label: 'Сон и восстановление' },
      { key: 'work-life-balance', label: 'Баланс жизни и работы' },
    ],
  },
  {
    key: 'home',
    label: 'Дом и уют',
    color: '#f7ebe5',
    subcategories: [
      { key: 'cleaning', label: 'Уборка и организация' },
      { key: 'home-finance', label: 'Домашние финансы' },
      { key: 'cooking', label: 'Приготовление еды' },
      { key: 'plants', label: 'Домашние растения' },
      { key: 'repair', label: 'Ремонт' },
      { key: 'storage', label: 'Хранение вещей' },
    ],
  },
] as const

type CategoryItem = typeof CATEGORIES[number]

export type CategoryKey = CategoryItem['key']
export type SubcategoryKey = CategoryItem['subcategories'][number]['key']

/** Находит родительскую категорию по ключу подкатегории (используется для цвета тега) */
export const getCategoryBySubcategory = (subcategory: string): CategoryKey | undefined =>
  CATEGORIES.find((category) =>
    category.subcategories.some((item) => item.key === subcategory)
  )?.key

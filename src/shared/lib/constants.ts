export const ROUTES = {
  HOME: '/',
  SKILL: '/skill/:id',
  PROFILE: '/profile',
  FAVORITES: '/favorites',
  CREATE: '/create',
  LOGIN: '/login',
  REGISTER: '/register',
  REGISTER_STEP_1: '/register/step-1',
  REGISTER_STEP_2: '/register/step-2',
  REGISTER_STEP_3: '/register/step-3',
  // Страниц под ними пока нет — ведут на NotFoundPage через catch-all роут
  ABOUT: '/about',
  CONTACTS: '/contacts',
  BLOG: '/blog',
  PRIVACY: '/privacy',
  TERMS: '/terms',
} as const

export const SKILL_CATEGORIES = [
  'Программирование',
  'Дизайн',
  'Языки',
  'Музыка',
  'Спорт',
  'Кулинария',
  'Фото и видео',
  'Бизнес',
  'Другое',
] as const

export const LOCAL_STORAGE_KEYS = {
  AUTH_USER: 'skillswap_auth_user',
  REAL_AUTH: 'skillswap_real_auth',
  FAVORITES: 'skillswap_favorites',
  REQUESTS: 'skillswap_requests',
  NOTIFICATIONS: 'skillswap_notifications',
  THEME: 'skillswap_theme',
  // Правки личного кабинета — накладываются поверх мок-данных из users.json,
  // т.к. это статичный файл и писать в него по-настоящему некуда
  PROFILE_OVERRIDES: 'skillswap_profile_overrides',
  // Созданные и отредактированные навыки накладываются поверх skills.json
  SKILL_OVERRIDES: 'skillswap_skill_overrides',
} as const

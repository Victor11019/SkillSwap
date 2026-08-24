export const CITIES = [
  { key: 'moscow', label: 'Москва' },
  { key: 'spb', label: 'Санкт-Петербург' },
  { key: 'novosibirsk', label: 'Новосибирск' },
  { key: 'ekaterinburg', label: 'Екатеринбург' },
  { key: 'kazan', label: 'Казань' },
  { key: 'nizhny-novgorod', label: 'Нижний Новгород' },
  { key: 'chelyabinsk', label: 'Челябинск' },
  { key: 'krasnoyarsk', label: 'Красноярск' },
  { key: 'samara', label: 'Самара' },
  { key: 'ufa', label: 'Уфа' },
  { key: 'rostov', label: 'Ростов-на-Дону' },
  { key: 'krasnodar', label: 'Краснодар' },
  { key: 'omsk', label: 'Омск' },
  { key: 'voronezh', label: 'Воронеж' },
  { key: 'perm', label: 'Пермь' },
] as const

export type CityKey = typeof CITIES[number]['key']

/** Возвращает название города по ключу */
export const cityLabel = (key: CityKey): string =>
  CITIES.find((city) => city.key === key)?.label ?? key

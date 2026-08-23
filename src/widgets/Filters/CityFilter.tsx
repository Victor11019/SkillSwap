import { useState } from 'react'
import { CITIES, type CityKey } from '@/shared/lib/cities'
import { Checkbox } from '@/shared/ui/Checkbox'
import styles from './Filters.module.css'

export function CityFilter() {
  const [selectedCities, setSelectedCities] = useState<CityKey[]>([])

  function toggleCity(key: CityKey) {
    setSelectedCities((prevSelectedCities) =>
      prevSelectedCities.includes(key)
        ? prevSelectedCities.filter((city) => city !== key)
        : [...prevSelectedCities, key],
    )
  }

  return (
    <div className={styles.section}>
      <p className={styles.title}>Город</p>
      <div className={styles.optionsListInline}>
        {CITIES.map((city) => (
          <Checkbox
            key={city.key}
            label={city.label}
            checked={selectedCities.includes(city.key)}
            onChange={() => toggleCity(city.key)}
          />
        ))}
      </div>
    </div>
  )
}

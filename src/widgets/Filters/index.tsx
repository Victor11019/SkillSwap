import { GenderFilter } from './GenderFilter'
import { CityFilter } from './CityFilter'
import { SortSkills } from './SortSkills'
import styles from './Filters.module.css'

export function Filters() {
  return (
    <div className={styles.wrapper}>
      <GenderFilter />
      <CityFilter />
      <SortSkills />
    </div>
  )
}

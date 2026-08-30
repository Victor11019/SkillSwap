import { FiltersHeader } from './FiltersHeader'
import { TypeFilter } from './TypeFilter'
import { CategoryFilter } from './CategoryFilter'
import { GenderFilter } from './GenderFilter'
import { CityFilter } from './CityFilter'
import { SortSkills } from './SortSkills'
import styles from './Filters.module.css'

export function Filters() {
  return (
    <div className={styles.wrapper}>
      <FiltersHeader />
      <TypeFilter />
      <CategoryFilter />
      <GenderFilter />
      <CityFilter direction='column'/>
      <SortSkills />
    </div>
  )
}

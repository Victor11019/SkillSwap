import { generateId } from '@/shared/lib/helpers'
import styles from './SkillTag.module.css'

interface SkillTagProps {
  skills: string[][], // [[категория, подкатегория], ...]
  title: 'Может научить:' | 'Хочет научиться:'
}

export const SkillTag = ({ title, skills }: SkillTagProps) => {
  const count = skills.length
  let more
  if (count > 2) {
    more = <div className={`${styles.tag} ${styles.more}`}>{`+${count - 2}`}</div>
  }
  const elements = skills.map((item, id) =>
    id < 2 && <div key={generateId()} className={`${styles.tag} ${styles[item[0]]}`}>
      {item[1]}
    </div>
  )
  return (
    <div className={styles.group}>
      <h4>{title}</h4>
      <div className={styles.tagContainer}>
        {elements}
        {count > 2 && more}
      </div>
    </div>
  )
}

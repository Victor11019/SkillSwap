import briefcase from './icons/briefcase.svg'
import palette from './icons/palette.svg'
import global from './icons/global.svg'
import book from './icons/book.svg'
import lifestyle from './icons/lifestyle.svg'
import home from './icons/home.svg'

const CATEGORY_ICONS = {
  business: briefcase,
  creativity: palette,
  languages: global,
  education: book,
  health: lifestyle,
  household: home,
} as const

export type SkillCategory = keyof typeof CATEGORY_ICONS

type CategoryIconProps = {
  category: SkillCategory
  size?: number
}

export function CategoryIcon({ category, size = 24 }: CategoryIconProps) {
  return <img src={CATEGORY_ICONS[category]} alt="" width={size} height={size} />
}

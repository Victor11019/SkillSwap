import { useEffect, useRef, type InputHTMLAttributes } from 'react'
import styles from './Checkbox.module.css'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  level?: number // уровень вложенности для дерева категорий: 0 = категория, 1 = подкатегория
  indeterminate?: boolean // родитель с частично выбранными потомками
}

export function Checkbox({
  label,
  level = 0,
  indeterminate = false,
  className,
  disabled,
  style,
  ...rest
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement | null>(null)

  // React не умеет ставить indeterminate через проп — это свойство DOM-узла,
  // не атрибут, поэтому выставляем вручную при каждом изменении
  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  return (
    <label
      className={[styles.wrapper, disabled && styles.disabled, className].filter(Boolean).join(' ')}
      style={{ paddingLeft: level * 20, ...style }}
    >
      <input
        type="checkbox"
        ref={ref}
        className={styles.input}
        disabled={disabled}
        {...rest}
      />
      <span className={styles.box} aria-hidden="true" />
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}

import styles from './RadioGroup.module.css'

type RadioOption = {
  value: string
  label: string
}

type RadioGroupProps = {
  label?: string
  name: string
  options: RadioOption[]
  value: string
  onChange: (value: string) => void
}

export const RadioGroup = ({ label, name, options, value, onChange }: RadioGroupProps) => {
  return (
    <fieldset className={styles.group}>
      {/* необязательный заголовок - Пол автора */}
      {label && <legend className={styles.legend}>{label}</legend>}

      {options.map((option) => (
        <label className={styles.option} key={option.value}>
          <input
            className={styles.input}
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />

          <span className={styles.dot} aria-hidden="true" />
          <span className={styles.label}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  )
}

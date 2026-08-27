import { useState, forwardRef, useRef, type InputHTMLAttributes } from 'react'
import styles from './InputSelect.module.css'
import arrowDown from '@/shared/assets/images/chevron-down.svg'
import cross from '@/shared/assets/images/cross.svg'
import { useOutsideClickClose } from '@/shared/hooks/useOutsideClickClose'

type OptionType = {
  key: string
  label: string
}

interface InputSelectProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  disabled?: boolean
  id: string
  placeholder?: string
  error?: string
  options: ReadonlyArray<OptionType>
  className?: string
  value?: string | null
  onChange?: (value: string | null) => void
  onBlur?: React.FocusEventHandler<HTMLInputElement>
}

export const InputSelect = forwardRef<HTMLInputElement, InputSelectProps>(
  (
    {
      disabled,
      id,
      placeholder,
      error,
      options,
      className,
      value,
      onChange,
      onBlur,

      ...props
    },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const rootRef = useRef<HTMLDivElement>(null)

    const [query, setQuery] = useState('')

    useOutsideClickClose({
      isOpen,
      rootRef,
      onChange: setIsOpen,
    })

    const filtered = options.filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase()),
    )

    const handleSelect = (option: OptionType) => {
      const formValue = option.key
      onChange?.(formValue)

      setQuery('')
      setIsOpen(false)
    }

    const clearSelect = () => {
      const formValue = null

      onChange?.(formValue)
      setQuery('')
    }

    const handleInputClick = () => {
      if (!isOpen) setIsOpen(true)
    }

    const displayValue =
      value !== undefined ? (options.find((o) => o.key === value)?.label ?? query) : query

    const classes = [styles.input, error && styles.error, className].filter(Boolean).join(' ')

    return (
      <div className={styles.wrapper}>
        <div className={styles.inputWrapper} ref={rootRef} onClick={handleInputClick}>
          {value != null ? (
            <button onClick={clearSelect} type="button" className={`${styles.close} ${isOpen ? `${styles.open}` : ''}`}>
              <img src={cross} alt="удалить значение" />
            </button>
          ) : (
            <img src={arrowDown} alt="раскрыть список" className={`${styles.arrow} ${isOpen ? `${styles.open}` : ''}`} />
          )}

          <input
            ref={ref}
            id={id}
            type="text"
            className={`${classes} ${isOpen ? `${styles.open}` : ''}`}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            placeholder={placeholder}
            value={displayValue}
            onChange={(e) => setQuery(e.target.value)}
            onBlur={onBlur}
            {...props}
          />

          {isOpen && filtered.length > 0 && (
            <div className={`${styles.listOptionsWrapper} ${isOpen ? `${styles.open}` : ''}`}>
              <ul className={styles.listOptions}>
                {filtered.map((option) => (
                  <li
                    key={option.key}
                    onClick={() => handleSelect(option)}
                    className={styles.option}
                  >
                    {option.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {error && <span className={styles.errorText}>{error}</span>}
      </div>
    )
  },
)

InputSelect.displayName = 'InputSelect'

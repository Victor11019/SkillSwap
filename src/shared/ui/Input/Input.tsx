import { forwardRef, type InputHTMLAttributes } from 'react'
import styles from './Input.module.css'

type InputVariant = 'text' | 'search'
// удалила Omit<..., type>, чтобы можно было его использовать на странице регистрации
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant
  // Текст ошибки валидации (react-hook-form/yup). Если задан, то поле подсвечивается
  // и текст показывается под инпутом. Если не задан, то компонент выглядит обычно
  error?: string
}

// forwardRef обязателен: react-hook-form регистрирует поля через ref
// (register('email') передаёт ref внутрь инпута), но без forwardRef
// сторонняя форма не сможет получить доступ к DOM-элементу
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ variant = 'text', error, className, disabled, ...rest }, ref) => {
    // Собираем классы так же, как в Button: базовый + вариант + опциональный error/className
    const classes = [
      styles.input,
      styles[variant],
      error && styles.error, // применяется только когда есть текст ошибки
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      // Обёртка нужна, чтобы уместить рядом с input ещё иконку лупы и текст ошибки —
      // сам <input> остаётся чистым элементом формы
      <div className={styles.wrapper}>
        {/* Иконка лупы рисуется только для варианта "поиск" (Header, "Искать навык") */}
        {variant === 'search' && <span className={styles.searchIcon} aria-hidden="true" />}

        <input
          ref={ref}
          className={classes}
          disabled={disabled}
          // aria-invalid — стандартный сигнал для скринридеров о невалидном поле,
          // связан с error, а не дублирует его вручную
          aria-invalid={Boolean(error)}
          {...rest}
        />

        {/* Текст ошибки рендерится только когда он есть, а по умолчанию остется пустым */}
        {error && <span className={styles.errorText}>{error}</span>}
      </div>
    )
  }
)

// displayName нужен для React DevTools тк без него forwardRef-компоненты
// в дереве отображаются как безымянный Forwarв-что-то там..
Input.displayName = 'Input'

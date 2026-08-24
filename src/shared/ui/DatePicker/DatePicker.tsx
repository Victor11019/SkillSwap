import ReactDatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import calendarIcon from './calendar.svg'
import styles from './DatePicker.module.css'

interface DatePickerProps {
  value: Date | null
  onChange: (date: Date | null) => void
  onBlur?: () => void
  name?: string
  id?: string
  placeholderText?: string
  dateFormat?: string
  minDate?: Date
  maxDate?: Date
  disabled?: boolean
  // Текст ошибки валидации — тот же паттерн, что и в Input
  error?: string
  className?: string
}

// Обёртка над react-datepicker: приводим API к тому же виду, что и у остальных
// полей формы (value/onChange/error), чтобы подключаться через react-hook-form
// Controller — сам react-datepicker не поддерживает onChange(event), а сразу
// отдаёт выбранную дату. Библиотечный тип пропсов не используем напрямую —
// это union из режимов single/range/multiple select с разной сигнатурой onChange,
// а нам нужен только одиночный выбор даты.
export function DatePicker({
  value,
  onChange,
  onBlur,
  name,
  id,
  placeholderText,
  dateFormat = 'dd.MM.yyyy',
  minDate,
  maxDate,
  disabled,
  error,
  className,
}: DatePickerProps) {
  const classes = [styles.input, error && styles.error, className].filter(Boolean).join(' ')

  return (
    <div className={styles.wrapper}>
      <ReactDatePicker
        selected={value}
        onChange={onChange}
        onBlur={onBlur}
        name={name}
        id={id}
        dateFormat={dateFormat}
        placeholderText={placeholderText ?? 'дд.мм.гггг'}
        minDate={minDate}
        maxDate={maxDate}
        disabled={disabled}
        className={classes}
        calendarClassName={styles.calendar}
        // Дропдауны для месяца/года вместо постраничного клика по стрелкам —
        // без них выбрать дату рождения 30-летней давности неудобно
        showYearDropdown
        showMonthDropdown
        dropdownMode="select"
        scrollableYearDropdown
        yearDropdownItemNumber={100}
      />
      <img src={calendarIcon} alt="" className={styles.calendarIcon} />
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  )
}

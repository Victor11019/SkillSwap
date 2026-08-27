import { forwardRef } from 'react';
import styles from './Select.module.css';
import chevronDownIcon from '@/shared/assets/images/chevron-down.svg'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  placeholder?: string;
  options: ReadonlyArray<{ key: string; label: string }>;
  id?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({  error, placeholder = 'Не указан', className, id, options, ...props }, ref) => {
    const classes = [
      styles.select,
      error && styles.error,
      className,
    ]
      .filter(Boolean)
      .join(' ')
    return (
      <div className={styles.formGroup}>

        <div className={styles.selectWrapper}>
          <select
            ref={ref}
            className={classes}
            id={id}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.key} value={option.key}>
                {option.label}
              </option>
            ))}
          </select>
          <img
            src={chevronDownIcon}
            alt=""
            className={styles.selectChevron}
          />
        </div>
        {error && <span className={styles.errorText}>{error}</span>}
      </div>
    );
  },
);

Select.displayName = 'Select';

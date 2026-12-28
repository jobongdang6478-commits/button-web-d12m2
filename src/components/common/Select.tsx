import { useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: ReadonlyArray<SelectOption>;
  error?: string;
  helperText?: string;
  placeholder?: string;
}

export default function Select({
  label,
  options,
  error,
  helperText,
  placeholder,
  id,
  className,
  required,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={styles.field}>
      <label htmlFor={selectId} className={styles.label}>
        {label}
        {required && <span className={styles.required}> *</span>}
      </label>
      <select
        id={selectId}
        required={required}
        className={[
          styles.select,
          error ? styles.selectError : '',
          className ?? '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={Boolean(error)}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : (
        helperText && <p className={styles.helper}>{helperText}</p>
      )}
    </div>
  );
}
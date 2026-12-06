import React, { useId, useState } from 'react';
import { AlertCircle, Eye, EyeOff, X } from 'lucide-react';
import styles from './InputField.module.css';

export interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  type?: 'text' | 'email' | 'password' | 'date' | 'time' | 'number' | 'search';
  placeholder?: string;
  helperText?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  leftIcon?: React.ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  multiline?: boolean;
  options?: Array<{ value: string; label: string }>;
  min?: string | number;
  max?: string | number;
  autoComplete?: string;
  id?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  onBlur,
  type = 'text',
  placeholder,
  helperText,
  error,
  disabled = false,
  required = false,
  leftIcon,
  clearable = false,
  onClear,
  multiline = false,
  options,
  min,
  max,
  autoComplete,
  id: providedId,
}) => {
  const autoId = useId();
  const id = providedId || autoId;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;
  const hasRightAction = isPassword || (clearable && value.length > 0);

  return (
    <div className={styles.wrapper}>
      <label htmlFor={id} className={styles.label}>
        {label}
        {required ? ' *' : ''}
      </label>

      <div
        className={[
          styles.fieldShell,
          error ? styles.error : '',
          disabled ? styles.disabled : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {leftIcon && <span className={styles.leftIcon}>{leftIcon}</span>}

        {options ? (
          <select
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={styles.select}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ) : multiline ? (
          <textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={styles.textarea}
          />
        ) : (
          <input
            id={id}
            type={effectiveType}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            placeholder={placeholder}
            disabled={disabled}
            min={min}
            max={max}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : helperText ? helperId : undefined}
            className={[
              styles.input,
              leftIcon ? styles.hasLeftIcon : '',
              hasRightAction ? styles.hasRightAction : '',
            ]
              .filter(Boolean)
              .join(' ')}
          />
        )}

        {isPassword && (
          <button
            type="button"
            className={styles.rightAction}
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={20} strokeWidth={2} /> : <Eye size={20} strokeWidth={2} />}
          </button>
        )}

        {!isPassword && clearable && value.length > 0 && (
          <button
            type="button"
            className={styles.rightAction}
            onClick={() => {
              onChange('');
              onClear?.();
            }}
            aria-label="Clear search"
          >
            <X size={20} strokeWidth={2} />
          </button>
        )}
      </div>

      {error ? (
        <div id={errorId} className={styles.errorRow} role="alert" aria-live="polite">
          <AlertCircle size={16} strokeWidth={2} className={styles.errorIcon} aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : helperText ? (
        <span id={helperId} className={styles.helper}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};

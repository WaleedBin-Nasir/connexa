import React from 'react';
import { ChevronRight } from 'lucide-react';
import styles from './ListRow.module.css';

export interface ListRowProps {
  label: string;
  subtitle?: string;
  icon?: React.ReactNode;
  variant?: 'default' | 'primary' | 'danger';
  onClick?: () => void;
  hideChevron?: boolean;
}

export const ListRow: React.FC<ListRowProps> = ({
  label,
  subtitle,
  icon,
  variant = 'default',
  onClick,
  hideChevron = false,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        styles.row,
        variant === 'primary' ? styles.primary : '',
        variant === 'danger' ? styles.danger : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={styles.left}>
        {icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</span>}
        <div>
          <div className={styles.label}>{label}</div>
          {subtitle && <div className={styles.sub}>{subtitle}</div>}
        </div>
      </div>
      {!hideChevron && <ChevronRight size={20} strokeWidth={2.2} aria-hidden="true" />}
    </button>
  );
};

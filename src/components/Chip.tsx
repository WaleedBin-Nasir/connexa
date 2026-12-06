import React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import styles from './Chip.module.css';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onClick?: () => void;
  hasDropdown?: boolean;
  ariaLabel?: string;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  selected = false,
  onClick,
  hasDropdown = false,
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={ariaLabel || label}
      className={[styles.chip, selected ? styles.selected : ''].filter(Boolean).join(' ')}
    >
      {selected && <Check size={16} strokeWidth={2.2} aria-hidden="true" />}
      <span>{label}</span>
      {hasDropdown && <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />}
    </button>
  );
};

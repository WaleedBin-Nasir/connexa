import React from 'react';
import { AlertCircle, BadgeCheck, Check, Clock } from 'lucide-react';
import styles from './Tag.module.css';

export type TagKind = 'verified' | 'info' | 'warning' | 'full' | 'success' | 'neutral';

export interface TagProps {
  kind?: TagKind;
  label: string;
  showIcon?: boolean;
}

export const Tag: React.FC<TagProps> = ({ kind = 'neutral', label, showIcon = true }) => {
  const renderIcon = () => {
    if (!showIcon) return null;
    switch (kind) {
      case 'verified':
        return <BadgeCheck size={14} strokeWidth={2.2} aria-hidden="true" />;
      case 'warning':
        return <Clock size={14} strokeWidth={2.2} aria-hidden="true" />;
      case 'full':
        return <AlertCircle size={14} strokeWidth={2.2} aria-hidden="true" />;
      case 'success':
        return <Check size={14} strokeWidth={2.2} aria-hidden="true" />;
      default:
        return null;
    }
  };

  return (
    <span className={`${styles.tag} ${styles[kind]}`}>
      {renderIcon()}
      <span>{label}</span>
    </span>
  );
};

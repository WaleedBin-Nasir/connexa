import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import styles from './StepIndicator.module.css';

export interface StepIndicatorProps {
  currentStep: 1 | 2 | 3 | 4;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const { t } = useApp();
  const steps = [t('stepDetails'), t('stepReview'), t('stepConfirm'), t('stepTicket')];

  return (
    <nav className={styles.container} aria-label="Registration steps">
      {steps.map((label, idx) => {
        const stepNum = idx + 1;
        const isDone = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        const hasNext = idx < steps.length - 1;

        return (
          <div key={label} className={styles.step} aria-current={isCurrent ? 'step' : undefined}>
            {hasNext && (
              <div
                className={`${styles.connector} ${isDone ? styles.connectorDone : ''}`}
                aria-hidden="true"
              />
            )}
            <div
              className={[
                styles.dot,
                isDone ? styles.dotDone : '',
                isCurrent ? styles.dotCurrent : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {isDone ? <Check size={16} strokeWidth={2.5} aria-hidden="true" /> : stepNum}
            </div>
            <span
              className={[
                styles.label,
                isCurrent ? styles.labelCurrent : '',
                isDone ? styles.labelDone : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {label}
            </span>
          </div>
        );
      })}
    </nav>
  );
};

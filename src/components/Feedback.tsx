import React, { useEffect, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Inbox,
  Info,
  SearchX,
  ServerCrash,
  WifiOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './Button';
import styles from './Feedback.module.css';

/* 1. Toast Host */
export const ToastContainer: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const accentClass =
    toast.kind === 'success'
      ? styles.toastSuccess
      : toast.kind === 'error'
      ? styles.toastError
      : styles.toastInfo;

  const Icon =
    toast.kind === 'success'
      ? CheckCircle2
      : toast.kind === 'error'
      ? AlertCircle
      : Info;

  return (
    <div className={styles.toastHost} aria-live="polite" aria-atomic="true">
      <div className={styles.toast} role="status">
        <div className={`${styles.toastAccent} ${accentClass}`} aria-hidden="true" />
        <div className={styles.toastBody}>
          <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
          <span>{toast.message}</span>
        </div>
        {toast.actionLabel && toast.onAction && (
          <button
            type="button"
            className={styles.toastAction}
            onClick={() => {
              toast.onAction?.();
              dismissToast();
            }}
          >
            {toast.actionLabel}
          </button>
        )}
      </div>
    </div>
  );
};

/* 2. Dialog with Focus Trap */
export interface DialogProps {
  open: boolean;
  kind?: 'confirm' | 'danger';
  title: string;
  body: string;
  primaryLabel: string;
  secondaryLabel?: string;
  onPrimary: () => void;
  onSecondary?: () => void;
  onClose?: () => void;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  kind = 'confirm',
  title,
  body,
  primaryLabel,
  secondaryLabel = 'Cancel',
  onPrimary,
  onSecondary,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const container = dialogRef.current;
    if (container) {
      const focusable = container.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusable[0]?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={styles.scrim}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-body"
      >
        <h2 id="dialog-title" className="type-h2">
          {title}
        </h2>
        <p id="dialog-body" className={styles.dialogBody}>
          {body}
        </p>
        <div className={styles.dialogActions}>
          <Button
            variant={kind === 'danger' ? 'danger' : 'primary'}
            fullWidth
            onClick={onPrimary}
          >
            {primaryLabel}
          </Button>
          {secondaryLabel && (
            <Button
              variant="text"
              fullWidth
              onClick={onSecondary || onClose}
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

/* 3. Banner */
export interface BannerProps {
  kind: 'offline' | 'error' | 'success';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  fullBleed?: boolean;
}

export const Banner: React.FC<BannerProps> = ({
  kind,
  message,
  actionLabel,
  onAction,
  fullBleed = false,
}) => {
  const kindClass =
    kind === 'offline'
      ? styles.bannerOffline
      : kind === 'error'
      ? styles.bannerError
      : styles.bannerSuccess;

  const Icon =
    kind === 'offline' ? WifiOff : kind === 'error' ? AlertCircle : CheckCircle2;

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`${styles.banner} ${kindClass} ${fullBleed ? styles.bannerFullBleed : ''}`}
    >
      <div className={styles.bannerLeft}>
        <Icon size={18} strokeWidth={2.2} aria-hidden="true" />
        <span>{message}</span>
      </div>
      {actionLabel && onAction && (
        <button type="button" className={styles.bannerBtn} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

/* 4. StateBlock */
export interface StateBlockProps {
  kind: 'empty' | 'no_results' | 'error' | 'offline' | 'server_error';
  title: string;
  body: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}

export const StateBlock: React.FC<StateBlockProps> = ({
  kind,
  title,
  body,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) => {
  const Icon =
    kind === 'empty'
      ? Inbox
      : kind === 'no_results'
      ? SearchX
      : kind === 'offline'
      ? WifiOff
      : kind === 'server_error'
      ? ServerCrash
      : AlertCircle;

  const circleClass =
    kind === 'error' || kind === 'server_error'
      ? `${styles.stateCircle} ${styles.stateCircleError}`
      : kind === 'offline'
      ? `${styles.stateCircle} ${styles.stateCircleOffline}`
      : styles.stateCircle;

  return (
    <div className={styles.stateBlock}>
      <div className={circleClass} aria-hidden="true">
        <Icon size={44} strokeWidth={1.8} />
      </div>
      <h3 className="type-h3">{title}</h3>
      <p className={styles.stateBody}>{body}</p>
      {(primaryLabel || secondaryLabel) && (
        <div className={styles.stateActions}>
          {primaryLabel && onPrimary && (
            <Button variant="primary" fullWidth onClick={onPrimary}>
              {primaryLabel}
            </Button>
          )}
          {secondaryLabel && onSecondary && (
            <Button variant="text" fullWidth onClick={onSecondary}>
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

/* 5. Loading + Skeleton Cards */
export const SkeletonCard: React.FC = () => (
  <div className={`${styles.skeletonCard} skeleton-pulse`} aria-hidden="true">
    <div className={styles.skeletonTile} />
    <div className={styles.skeletonLines}>
      <div className={styles.skeletonLine} style={{ width: '72%' }} />
      <div className={styles.skeletonLine} style={{ width: '54%' }} />
      <div className={styles.skeletonLine} style={{ width: '38%' }} />
    </div>
  </div>
);

export const LoadingList: React.FC<{ message: string; count?: number }> = ({
  message,
  count = 3,
}) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} aria-busy="true">
    <div className={styles.loadingHeader}>
      <span className={styles.loadingSpinner} aria-hidden="true" />
      <span>{message}</span>
    </div>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './Button';
import styles from './DemoPanel.module.css';

interface ToggleItemProps {
  label: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

const ToggleItem: React.FC<ToggleItemProps> = ({ label, description, checked, onToggle }) => (
  <div className={styles.toggleRow}>
    <div>
      <div className={styles.toggleLabel}>{label}</div>
      <div className={styles.toggleSub}>{description}</div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`${styles.switch} ${checked ? styles.switchOn : ''}`}
    >
      <span className={styles.thumb} />
    </button>
  </div>
);

export const DemoPanel: React.FC = () => {
  const {
    demoPanelOpen,
    setDemoPanelOpen,
    demoSettings,
    updateDemoSettings,
    resetDemoData,
    setNotificationsDeniedOpen,
  } = useApp();

  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!demoPanelOpen) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const container = sheetRef.current;
    if (container) {
      const focusable = container.querySelectorAll<HTMLElement>(
        'button:not(:disabled), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      focusable[0]?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDemoPanelOpen(false);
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
  }, [demoPanelOpen, setDemoPanelOpen]);

  if (!demoPanelOpen) return null;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) setDemoPanelOpen(false);
      }}
    >
      <div
        ref={sheetRef}
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-label="Demo control panel"
      >
        <div className={styles.header}>
          <div>
            <h2 className="type-h2">Demo Panel</h2>
            <p className="type-caption" style={{ color: 'var(--color-text-secondary)' }}>
              Test error, offline, and latency states
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setDemoPanelOpen(false)}
            aria-label="Close demo panel"
          >
            <X size={22} />
          </button>
        </div>

        <ToggleItem
          label="Simulate offline"
          description="Show offline banners and full-screen offline states"
          checked={demoSettings.simulateOffline}
          onToggle={() => updateDemoSettings({ simulateOffline: !demoSettings.simulateOffline })}
        />

        <ToggleItem
          label="Simulate server error"
          description="Show Connexa is having trouble (500) states"
          checked={demoSettings.simulateServerError}
          onToggle={() =>
            updateDemoSettings({ simulateServerError: !demoSettings.simulateServerError })
          }
        />

        <ToggleItem
          label="Slow network"
          description="Increase simulated loading delay to ~1.7 s"
          checked={demoSettings.slowNetwork}
          onToggle={() => updateDemoSettings({ slowNetwork: !demoSettings.slowNetwork })}
        />

        <ToggleItem
          label="Fail next payment"
          description="First Confirm in Review fails; retry succeeds"
          checked={demoSettings.failNextPayment}
          onToggle={() => updateDemoSettings({ failNextPayment: !demoSettings.failNextPayment })}
        />

        <ToggleItem
          label="Fail next publish"
          description="First Publish in Create Event fails; retry succeeds"
          checked={demoSettings.failNextPublish}
          onToggle={() => updateDemoSettings({ failNextPublish: !demoSettings.failNextPublish })}
        />

        <ToggleItem
          label="Expire session"
          description="Show session expired dialog over scrim"
          checked={demoSettings.sessionExpired}
          onToggle={() => updateDemoSettings({ sessionExpired: !demoSettings.sessionExpired })}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          <Button
            variant="secondary"
            compact
            fullWidth
            onClick={() => {
              setDemoPanelOpen(false);
              setNotificationsDeniedOpen(true);
            }}
          >
            Test notifications off
          </Button>
          <Button variant="danger" compact fullWidth onClick={resetDemoData}>
            Reset demo data
          </Button>
        </div>
      </div>
    </div>
  );
};

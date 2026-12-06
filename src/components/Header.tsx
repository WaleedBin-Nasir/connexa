import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, Infinity as InfinityIcon, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import styles from './Header.module.css';

export interface HeaderProps {
  variant?: 'root' | 'back';
  onBack?: () => void;
  disableBack?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  variant = 'root',
  onBack,
  disableBack = false,
}) => {
  const navigate = useNavigate();
  const { registerLogoTap, currentUser, setNotificationsDeniedOpen, showToast } = useApp();

  const handleBack = () => {
    if (disableBack) return;
    if (onBack) {
      onBack();
    } else {
      navigate(-1);
    }
  };

  const handleNotificationsClick = () => {
    if (currentUser && !currentUser.notificationsEnabled) {
      setNotificationsDeniedOpen(true);
    } else if (!currentUser) {
      setNotificationsDeniedOpen(true);
    } else {
      showToast('info', 'No new notifications right now.');
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {variant === 'root' ? (
          <button
            type="button"
            className={styles.brandBtn}
            onClick={registerLogoTap}
            aria-label="Connexa home brand"
          >
            <span className={styles.logoBadge} aria-hidden="true">
              <InfinityIcon size={20} strokeWidth={2.2} />
            </span>
            <span className="type-h2">Connexa</span>
          </button>
        ) : (
          <button
            type="button"
            className={styles.backBtn}
            onClick={handleBack}
            disabled={disableBack}
            aria-label="Go back"
          >
            <ArrowLeft size={22} strokeWidth={2} aria-hidden="true" />
            <span>Back</span>
          </button>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => navigate('/search')}
          aria-label="Search"
        >
          <Search size={22} strokeWidth={2} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={styles.iconBtn}
          onClick={handleNotificationsClick}
          aria-label="Notifications"
        >
          <Bell size={22} strokeWidth={2} aria-hidden="true" />
          {currentUser?.notificationsEnabled && <span className={styles.notifDot} aria-hidden="true" />}
        </button>

        <button
          type="button"
          className={styles.helpBtn}
          onClick={() => navigate('/help')}
        >
          Help
        </button>
      </div>
    </header>
  );
};

export interface HeroStripProps {
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  onSearchClick?: () => void;
  onSearchSubmit?: () => void;
}

export const HeroStrip: React.FC<HeroStripProps> = ({
  title,
  subtitle,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  onSearchClick,
  onSearchSubmit,
}) => {
  return (
    <div className={styles.hero}>
      <h1 className="type-h1">{title}</h1>
      {subtitle && <p className={styles.heroSubtitle}>{subtitle}</p>}

      {searchPlaceholder && onSearchClick && (
        <button
          type="button"
          className={styles.searchPill}
          onClick={onSearchClick}
          aria-label={searchPlaceholder}
        >
          <Search size={20} strokeWidth={2} aria-hidden="true" />
          <span style={{ fontSize: 15, lineHeight: '20px' }}>{searchPlaceholder}</span>
        </button>
      )}

      {searchPlaceholder && !onSearchClick && onSearchChange && (
        <form
          className={styles.searchPill}
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit?.();
          }}
        >
          <Search size={20} strokeWidth={2} aria-hidden="true" />
          <input
            type="search"
            className={styles.searchInput}
            placeholder={searchPlaceholder}
            value={searchValue ?? ''}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label={searchPlaceholder}
          />
          {searchValue && searchValue.length > 0 && (
            <button
              type="button"
              className={styles.searchClear}
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={18} strokeWidth={2} />
            </button>
          )}
        </form>
      )}
    </div>
  );
};

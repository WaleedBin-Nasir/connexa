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
  const {
    registerLogoTap,
    currentUser,
    setNotificationsDeniedOpen,
    showToast,
    t,
  } = useApp();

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
              <InfinityIcon size={20} strokeWidth={2.5} />
            </span>
            <span className="type-h2">{t('brand')}</span>
          </button>
        ) : (
          <button
            type="button"
            className={styles.backBtn}
            onClick={handleBack}
            disabled={disableBack}
            aria-label={t('back')}
          >
            <ArrowLeft size={18} strokeWidth={2.4} aria-hidden="true" />
            <span>{t('back')}</span>
          </button>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.iconBtn}
          onClick={() => navigate('/search')}
          aria-label={t('searchLabel')}
        >
          <Search size={20} strokeWidth={2.2} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={styles.iconBtn}
          onClick={handleNotificationsClick}
          aria-label={t('notificationsLabel')}
        >
          <Bell size={20} strokeWidth={2.2} aria-hidden="true" />
          {currentUser?.notificationsEnabled && (
            <span className={styles.notifDot} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className={styles.helpBtn}
          onClick={() => navigate('/help')}
        >
          {t('help')}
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
  showcase?: boolean;
  onShowcaseCardClick?: (communityId: string) => void;
}

export const HeroStrip: React.FC<HeroStripProps> = ({
  title,
  subtitle,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  onSearchClick,
  onSearchSubmit,
  showcase = false,
  onShowcaseCardClick,
}) => {
  const { t } = useApp();

  return (
    <div className={styles.hero}>
      {showcase ? (
        <div className={styles.showcaseStage}>
          {/* Subtle uppercase display backdrop + rotating lime stamp */}
          <div className={styles.bgDisplayWord} aria-hidden="true">
            <span>{t('heroBadgeTop')}</span>
            <span>{t('heroBadgeMid')}</span>
            <span>{t('heroBadgeBot')}</span>
          </div>

          <div className={styles.limeStamp} aria-hidden="true">
            <svg viewBox="0 0 100 100" className={styles.limeStampSvg}>
              <defs>
                <path
                  id="stampCircle"
                  d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                />
              </defs>
              <text fill="#071338" fontSize="11.5" fontWeight="800" letterSpacing="1.6">
                <textPath href="#stampCircle">{t('heroStamp')}</textPath>
              </text>
              <path
                d="M40 56 L50 42 L60 56 M50 43 V64"
                fill="none"
                stroke="#071338"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div style={{ position: 'relative', zIndex: 2, paddingInlineEnd: 64 }}>
            <h1 className="type-h1">{title}</h1>
            {subtitle && <p className={styles.heroSubtitle}>{subtitle}</p>}
          </div>

          {/* Tilted frosted glass community avatar cards */}
          <div className={styles.glassCardsRow}>
            <button
              type="button"
              className={styles.glassCardLeft}
              onClick={() => onShowcaseCardClick?.('comm-photography-faisalabad')}
              style={{ border: '1.5px solid rgba(255,255,255,0.42)', textAlign: 'start' }}
            >
              <img
                src="/images/avatar-sana.jpg"
                alt="Photography Faisalabad"
                className={styles.glassAvatar}
              />
              <div style={{ minWidth: 0 }}>
                <div className={styles.glassCardTitle}>Photography</div>
                <div className={styles.glassCardSub}>128 members</div>
              </div>
            </button>

            <button
              type="button"
              className={styles.glassCardRight}
              onClick={() => onShowcaseCardClick?.('comm-tech-society')}
              style={{ border: '1.5px solid rgba(255,255,255,0.42)', textAlign: 'start' }}
            >
              <img
                src="/images/avatar-hamza.jpg"
                alt="Tech Society"
                className={styles.glassAvatar}
              />
              <div style={{ minWidth: 0 }}>
                <div className={styles.glassCardTitle}>Tech Society</div>
                <div className={styles.glassCardSub}>96 members</div>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.heroTitleRow}>
            <h1 className="type-h1">{title}</h1>
            <span className={styles.heroHash} aria-hidden="true">
              #CONNEXA
            </span>
          </div>
          {subtitle && <p className={styles.heroSubtitle}>{subtitle}</p>}
        </>
      )}

      {searchPlaceholder && onSearchClick && (
        <button
          type="button"
          className={styles.searchPill}
          onClick={onSearchClick}
          aria-label={searchPlaceholder}
        >
          <Search size={20} strokeWidth={2.2} color="#0B42E6" aria-hidden="true" />
          <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 500 }}>
            {searchPlaceholder}
          </span>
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
          <Search size={20} strokeWidth={2.2} color="#0B42E6" aria-hidden="true" />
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
              <X size={18} strokeWidth={2.2} />
            </button>
          )}
        </form>
      )}
    </div>
  );
};

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, CheckSquare, Home, User, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import styles from './TabBar.module.css';

export const TabBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useApp();

  const tabs = [
    { label: t('tabHome'), path: '/', icon: Home },
    { label: t('tabCommunities'), path: '/communities', icon: Users },
    { label: t('tabEvents'), path: '/events', icon: Calendar },
    { label: t('tabActivity'), path: '/activity', icon: CheckSquare },
    { label: t('tabProfile'), path: '/profile', icon: User },
  ] as const;

  const isTabActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <nav className={styles.wrapper} aria-label="Main navigation">
      <div className={styles.pill}>
        {tabs.map(({ label, path, icon: Icon }) => {
          const active = isTabActive(path);
          return (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              aria-current={active ? 'page' : undefined}
              className={`${styles.item} ${active ? styles.itemActive : ''}`}
            >
              <span className={styles.itemIcon}>
                <Icon size={20} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
              </span>
              <span className={styles.label}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

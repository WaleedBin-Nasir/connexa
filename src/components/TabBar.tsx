import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, CheckSquare, Home, User, Users } from 'lucide-react';
import styles from './TabBar.module.css';

const TABS = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Communities', path: '/communities', icon: Users },
  { label: 'Events', path: '/events', icon: Calendar },
  { label: 'My Activity', path: '/activity', icon: CheckSquare },
  { label: 'Profile', path: '/profile', icon: User },
] as const;

export const TabBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isTabActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <nav className={styles.wrapper} aria-label="Main navigation">
      <div className={styles.pill}>
        {TABS.map(({ label, path, icon: Icon }) => {
          const active = isTabActive(path);
          return (
            <button
              key={path}
              type="button"
              onClick={() => navigate(path)}
              aria-current={active ? 'page' : undefined}
              className={`${styles.item} ${active ? styles.itemActive : ''}`}
            >
              <Icon size={22} strokeWidth={active ? 2.2 : 2} aria-hidden="true" />
              <span className={styles.label}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

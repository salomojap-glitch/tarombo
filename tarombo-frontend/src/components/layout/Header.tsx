import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, User as UserIcon, Sun, Moon, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useThemeStore } from '../../stores/themeStore';
import styles from './Layout.module.css';

interface HeaderProps {
  onMenuClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useThemeStore();
  const location = useLocation();

  const getRouteTitle = (pathname: string) => {
    if (pathname === '/dashboard') return 'Dashboard';
    if (pathname === '/tree') return 'Pohon Silsilah';
    if (pathname.startsWith('/persons/')) return 'Detail Orang';
    if (pathname === '/persons') return 'Data Orang';
    if (pathname === '/spouses') return 'Data Pasangan';
    return 'Tarombo Digital';
  };

  const title = getRouteTitle(location.pathname);

  return (
    <header className={`${styles.header} glass`}>
      <div className={styles.headerLeft}>
        <button className={styles.menuBtn} onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <h2 className={styles.headerTitle} style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', fontWeight: 'normal' }}>
            Tarombo Digital
          </h2>
          {title !== 'Tarombo Digital' && (
            <>
              <ChevronRight size={14} color="var(--color-text-muted)" />
              <h2 className={styles.headerTitle} style={{ color: 'var(--color-gold-light)', fontWeight: 600 }}>
                {title}
              </h2>
            </>
          )}
        </div>
      </div>

      <div className={styles.headerRight}>
        <button 
          className={styles.themeToggle}
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        <div className={styles.userInfo}>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{user?.name || 'User'}</span>
            <span className={styles.userRole}>Administrator</span>
          </div>
          <div className={styles.userAvatar}>
            <UserIcon size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};


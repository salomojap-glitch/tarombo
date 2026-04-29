import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  GitMerge, 
  Users, 
  Heart, 
  LogOut,
  X
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import styles from './Layout.module.css';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.sidebarOpen : ''} glass`}>
      <div className={styles.sidebarHeader}>
        <div className={styles.sidebarBrand}>
          <div className={styles.brandIconSmall}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="var(--color-gold)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="text-gold">Tarombo</span>
        </div>
        <button className={styles.closeBtn} onClick={onClose}>
          <X size={20} />
        </button>
      </div>

      <nav className={styles.sidebarNav}>
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => 
            `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
          }
          end
        >
          <Home size={20} />
          <span>Dashboard</span>
        </NavLink>

        <div className={styles.navSection}>Modul Silsilah</div>

        <NavLink 
          to="/tree" 
          className={({ isActive }) => 
            `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
          }
        >
          <GitMerge size={20} />
          <span>Pohon Silsilah</span>
        </NavLink>

        <NavLink 
          to="/persons" 
          className={({ isActive }) => 
            `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
          }
        >
          <Users size={20} />
          <span>Data Orang</span>
        </NavLink>

        <NavLink 
          to="/spouses" 
          className={({ isActive }) => 
            `${styles.navItem} ${isActive ? styles.navItemActive : ''}`
          }
        >
          <Heart size={20} />
          <span>Data Pasangan</span>
        </NavLink>
      </nav>

      <div className={styles.sidebarFooter}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <LogOut size={20} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
};

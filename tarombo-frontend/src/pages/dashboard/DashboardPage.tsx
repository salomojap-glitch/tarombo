import React, { useEffect, useState } from 'react';
import { Users, Heart, Shield, GitMerge, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { personService } from '../../services/personService';
import { spouseService } from '../../services/spouseService';
import styles from './Dashboard.module.css';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [totalPersons, setTotalPersons] = useState<number | null>(null);
  const [totalSpouses, setTotalSpouses] = useState<number | null>(null);
  
  useEffect(() => {
    // Fetch total stats from APIs
    personService.getPersons({ limit: 1 })
      .then(res => setTotalPersons(res.pagination.total))
      .catch(console.error);
      
    spouseService.getSpouses({ limit: 1 })
      .then(res => setTotalSpouses(res.pagination.total))
      .catch(console.error);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 11) return 'Pagi';
    if (hour < 15) return 'Siang';
    if (hour < 18) return 'Sore';
    return 'Malam';
  };

  const stats = [
    {
      label: 'Total Orang',
      value: totalPersons !== null ? totalPersons.toString() : '...',
      icon: <Users size={24} />,
      color: 'var(--color-info)'
    },
    {
      label: 'Total Pasangan',
      value: totalSpouses !== null ? totalSpouses.toString() : '...',
      icon: <Heart size={24} />,
      color: 'var(--color-error)'
    },
    {
      label: 'Total Marga',
      value: totalPersons !== null ? '1+' : '...', // Placeholder since API doesn't aggregate marga
      icon: <Shield size={24} />,
      color: 'var(--color-warning)'
    },
    {
      label: 'Pohon Silsilah',
      value: 'Aktif',
      icon: <GitMerge size={24} />,
      color: 'var(--color-success)'
    }
  ];

  return (
    <div className={styles.dashboardContainer}>
      <header className={styles.dashboardHeader}>
        <h1 className="text-gold fade-in-up">Selamat {getGreeting()}, {user?.name || 'Admin'}!</h1>
        <p className="fade-in-up" style={{ animationDelay: '0.1s' }}>
          Selamat datang di panel kontrol Tarombo Digital. Berikut adalah ringkasan data silsilah Anda.
        </p>
      </header>

      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div 
            key={stat.label} 
            className={`glass-strong ${styles.statCard} fade-in-up`}
            style={{ animationDelay: `${0.1 + (index * 0.1)}s` }}
          >
            <div className={styles.statIcon} style={{ color: stat.color, backgroundColor: `${stat.color}20` }}>
              {stat.icon}
            </div>
            <div className={styles.statInfo}>
              <h3 className={styles.statValue}>{stat.value}</h3>
              <p className={styles.statLabel}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.dashboardContent} style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
        {/* Quick Actions Panel */}
        <div className={`glass ${styles.mainPanel} fade-in-up`} style={{ animationDelay: '0.5s', flex: 1, minWidth: '300px' }}>
          <div className={styles.panelHeader}>
            <h2>Aksi Cepat</h2>
          </div>
          <div className={styles.panelBody} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            
            <button 
              className="glass-strong" 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer', textAlign: 'left', background: 'var(--color-surface-2)', transition: 'all 0.2s' }}
              onClick={() => navigate('/tree')}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--color-gold)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ background: 'var(--color-gold-glow)', padding: 'var(--space-2)', borderRadius: '50%', color: 'var(--color-gold-bright)' }}><GitMerge size={24} /></div>
                <div>
                  <h3 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Lihat Pohon Silsilah</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>Eksplorasi visualisasi interaktif dari keluarga Anda.</p>
                </div>
              </div>
              <ArrowRight size={20} color="var(--color-text-muted)" />
            </button>

            <button 
              className="glass-strong" 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer', textAlign: 'left', background: 'var(--color-surface-2)', transition: 'all 0.2s' }}
              onClick={() => navigate('/persons')}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--color-info)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ background: 'var(--color-info-bg)', padding: 'var(--space-2)', borderRadius: '50%', color: 'var(--color-info)' }}><Users size={24} /></div>
                <div>
                  <h3 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Manajemen Orang</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>Tambah atau perbarui data kerabat baru.</p>
                </div>
              </div>
              <ArrowRight size={20} color="var(--color-text-muted)" />
            </button>

            <button 
              className="glass-strong" 
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', cursor: 'pointer', textAlign: 'left', background: 'var(--color-surface-2)', transition: 'all 0.2s' }}
              onClick={() => navigate('/spouses')}
              onMouseOver={e => e.currentTarget.style.borderColor = 'var(--color-error)'}
              onMouseOut={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ background: 'var(--color-error-bg)', padding: 'var(--space-2)', borderRadius: '50%', color: 'var(--color-error)' }}><Heart size={24} /></div>
                <div>
                  <h3 style={{ fontSize: 'var(--text-md)', margin: 0 }}>Data Pasangan</h3>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', margin: 0 }}>Kelola relasi pernikahan dan pasangan.</p>
                </div>
              </div>
              <ArrowRight size={20} color="var(--color-text-muted)" />
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

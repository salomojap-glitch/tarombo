import React, { useEffect, useState } from 'react';
import { X, User as UserIcon, Heart, Calendar, MapPin, Hash } from 'lucide-react';
import { useTreeStore } from '../../stores/treeStore';
import { personService } from '../../services/personService';
import type { Person } from '../../types';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import styles from './TreeComponents.module.css';

export const PersonInfoPanel: React.FC = () => {
  const { selectedPersonId, setSelectedPersonId, setRootPersonId } = useTreeStore();
  const [person, setPerson] = useState<Person | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPersonId) {
      setPerson(null);
      return;
    }

    const fetchPersonDetails = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await personService.getPerson(selectedPersonId);
        setPerson(data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Gagal memuat profil');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPersonDetails();
  }, [selectedPersonId]);

  if (!selectedPersonId) return null;

  return (
    <div className={`${styles.infoPanel} glass`}>
      <div className={styles.panelHeader}>
        <h3>Profil Detail</h3>
        <button className={styles.closeBtn} onClick={() => setSelectedPersonId(null)}>
          <X size={20} />
        </button>
      </div>

      <div className={styles.panelBody}>
        {isLoading ? (
          <div className={styles.centerContent}>
            <LoadingSpinner size="lg" color="var(--color-gold)" />
          </div>
        ) : error ? (
          <div className={styles.errorAlert}>{error}</div>
        ) : person ? (
          <div className="fade-in">
            {/* Header Profil */}
            <div className={styles.profileHeader}>
              <div className={styles.avatarLarge}>
                <UserIcon size={32} />
              </div>
              <h2 className={styles.profileName}>{person.name}</h2>
              <p className={styles.profileMarga}>
                Marga {person.marga} • {person.gender === 'male' ? 'Pria' : 'Wanita'}
              </p>
            </div>

            {/* Info Dasar */}
            <div className={styles.infoSection}>
              <h4 className={styles.sectionTitle}>Informasi Dasar</h4>
              <div className={styles.infoGrid}>
                {person.birth_date && (
                  <div className={styles.infoItem}>
                    <Calendar size={16} />
                    <span>Lahir: {new Date(person.birth_date).toLocaleDateString('id-ID')}</span>
                  </div>
                )}
                {person.birth_place && (
                  <div className={styles.infoItem}>
                    <MapPin size={16} />
                    <span>Tempat: {person.birth_place}</span>
                  </div>
                )}
                <div className={styles.infoItem}>
                  <Hash size={16} />
                  <span>Anak ke: {person.child_order || '-'}</span>
                </div>
              </div>
              {person.notes && (
                <div className={styles.notesBox}>
                  <strong>Catatan:</strong>
                  <p>{person.notes}</p>
                </div>
              )}
            </div>

            {/* Pasangan (Spouses) */}
            <div className={styles.infoSection}>
              <h4 className={styles.sectionTitle}>
                <Heart size={16} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />
                Pasangan
              </h4>
              {person.spouses && person.spouses.length > 0 ? (
                <ul className={styles.spouseList}>
                  {person.spouses.map(spouse => (
                    <li key={spouse.id} className={styles.spouseItem}>
                      <strong>{spouse.name}</strong>
                      <span className={styles.spouseMarga}>{spouse.marga}</span>
                      {spouse.married_at && (
                        <div className={styles.marriedDate}>
                          Menikah: {new Date(spouse.married_at).toLocaleDateString('id-ID')}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.emptyText}>Tidak ada data pasangan.</p>
              )}
            </div>

            {/* Actions */}
            <div className={styles.actionSection}>
              <Button 
                fullWidth 
                onClick={() => {
                  setRootPersonId(person.id);
                  setSelectedPersonId(null);
                }}
              >
                Jadikan Pusat Pohon
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

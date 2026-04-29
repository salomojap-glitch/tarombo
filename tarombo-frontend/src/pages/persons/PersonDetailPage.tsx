import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Link as LinkIcon, User, Calendar, MapPin, Hash, AlertCircle } from 'lucide-react';
import { personService } from '../../services/personService';
import { useToastStore } from '../../stores/toastStore';
import type { Person } from '../../types';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { PersonForm } from '../../components/forms/PersonForm';
import { LinkSpouseModal } from '../../components/forms/LinkSpouseModal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export const PersonDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addToast = useToastStore(state => state.addToast);
  
  const [person, setPerson] = useState<Person | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLinkSpouseModalOpen, setIsLinkSpouseModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const fetchPerson = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await personService.getPerson(id);
      setPerson(data);
    } catch (error) {
      addToast('Data tidak ditemukan', 'error');
      navigate('/persons');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPerson();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDelete = async () => {
    if (!id) return;
    try {
      await personService.deletePerson(id);
      addToast('Data berhasil dihapus', 'success');
      navigate('/persons');
    } catch (error) {
      addToast('Gagal menghapus data', 'error');
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
        <LoadingSpinner size="lg" color="var(--color-gold)" />
      </div>
    );
  }

  if (!person) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px', margin: '0 auto' }}>
      <button 
        onClick={() => navigate('/persons')}
        style={{ background: 'none', border: 'none', color: 'var(--color-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: 0 }}
      >
        <ArrowLeft size={16} /> Kembali ke Daftar
      </button>

      <div className="glass-strong" style={{ padding: '2rem', borderRadius: 'var(--radius-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--color-surface-2)', border: '2px solid var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gold)' }}>
              <User size={32} />
            </div>
            <div>
              <h1 style={{ fontSize: '2rem', margin: '0 0 0.25rem 0' }}>{person.name}</h1>
              <p style={{ color: 'var(--color-gold)', margin: 0, fontWeight: 500, fontSize: '1.125rem' }}>
                {person.marga} • {person.gender === 'male' ? 'Pria' : 'Wanita'}
              </p>
              <p style={{ color: 'var(--color-text-muted)', margin: '0.25rem 0 0 0', fontSize: '0.875rem' }}>
                ID: {person.id}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="outline" leftIcon={<Edit size={16} />} onClick={() => setIsEditModalOpen(true)}>Edit</Button>
            <Button variant="danger" leftIcon={<Trash2 size={16} />} onClick={() => setIsDeleteModalOpen(true)}>Hapus</Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem', background: 'var(--color-surface-1)', padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
          <div>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Calendar size={14} /> Tanggal Lahir
            </span>
            <p style={{ margin: 0 }}>{person.birth_date ? new Date(person.birth_date).toLocaleDateString('id-ID') : '-'}</p>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <MapPin size={14} /> Tempat Lahir
            </span>
            <p style={{ margin: 0 }}>{person.birth_place || '-'}</p>
          </div>
          <div>
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Hash size={14} /> Generasi & Urutan
            </span>
            <p style={{ margin: 0 }}>Gen {person.generation || '-'}, Anak ke-{person.child_order || '-'}</p>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.125rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>Data Orang Tua</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', margin: '0 0 0.25rem 0', textTransform: 'uppercase' }}>Ayah</p>
              {person.father ? (
                <p style={{ margin: 0, fontWeight: 500 }}>{person.father.name}</p>
              ) : (
                <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>Tidak ada data</p>
              )}
            </div>
            <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', margin: '0 0 0.25rem 0', textTransform: 'uppercase' }}>Ibu</p>
              {person.mother ? (
                <p style={{ margin: 0, fontWeight: 500 }}>{person.mother.name}</p>
              ) : (
                <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>Tidak ada data</p>
              )}
            </div>
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', margin: 0 }}>Daftar Pasangan</h3>
            <Button size="sm" variant="outline" leftIcon={<LinkIcon size={14} />} onClick={() => setIsLinkSpouseModalOpen(true)}>
              Hubungkan Pasangan
            </Button>
          </div>
          
          {person.spouses && person.spouses.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {person.spouses.map(spouse => (
                <div key={spouse.id} className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '1rem' }}>{spouse.name}</h4>
                    <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Marga {spouse.marga}</p>
                  </div>
                  {spouse.married_at && (
                    <div style={{ textAlign: 'right', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                      Menikah:<br/>{new Date(spouse.married_at).toLocaleDateString('id-ID')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--color-text-secondary)', textAlign: 'center', padding: '2rem 0', background: 'var(--color-surface-1)', borderRadius: 'var(--radius-md)' }}>
              Belum ada pasangan yang dihubungkan.
            </p>
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Data Orang" size="lg">
        <PersonForm 
          initialData={person}
          onCancel={() => setIsEditModalOpen(false)}
          onSuccess={() => {
            setIsEditModalOpen(false);
            fetchPerson();
          }}
        />
      </Modal>

      <Modal isOpen={isLinkSpouseModalOpen} onClose={() => setIsLinkSpouseModalOpen(false)} title="Hubungkan Pasangan">
        <LinkSpouseModal 
          personId={person.id}
          onCancel={() => setIsLinkSpouseModalOpen(false)}
          onSuccess={() => {
            setIsLinkSpouseModalOpen(false);
            fetchPerson();
          }}
        />
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Hapus Data">
        <div style={{ textAlign: 'center', padding: '1rem 0' }}>
          <AlertCircle size={48} className="text-error" style={{ margin: '0 auto 1rem' }} />
          <p style={{ marginBottom: '1.5rem' }}>Apakah Anda yakin ingin menghapus <strong>{person.name}</strong> secara permanen? Data yang sudah dihapus tidak dapat dikembalikan.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Button variant="ghost" onClick={() => setIsDeleteModalOpen(false)}>Batal</Button>
            <Button variant="danger" onClick={handleDelete}>Ya, Hapus Data</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Plus, Search, Heart, UserPlus } from 'lucide-react';
import { spouseService } from '../../services/spouseService';
import type { Spouse, PaginatedResponse } from '../../types';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { SpouseForm } from '../../components/forms/SpouseForm';
import { useToastStore } from '../../stores/toastStore';

export const SpouseListPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Spouse> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpouse, setEditingSpouse] = useState<Spouse | undefined>(undefined);
  const addToast = useToastStore(state => state.addToast);

  const fetchSpouses = async () => {
    setIsLoading(true);
    try {
      const res = await spouseService.getSpouses({ page, limit: 10, name: search || undefined });
      setData(res);
    } catch (error) {
      console.error('Failed to fetch spouses', error);
      addToast('Gagal memuat data pasangan', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSpouses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchSpouses();
  };

  const handleAdd = () => {
    setEditingSpouse(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (spouse: Spouse) => {
    setEditingSpouse(spouse);
    setIsModalOpen(true);
  };

  const columns = [
    { key: 'id', header: 'Spouse ID', render: (row: Spouse) => <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{row.id}</span> },
    { key: 'name', header: 'Nama Lengkap' },
    { key: 'marga', header: 'Marga' },
    { 
      key: 'gender', 
      header: 'Peran',
      render: (row: Spouse) => row.gender === 'female' ? 'Istri' : 'Suami'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="text-gold" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Manajemen Pasangan (Spouse)</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Kelola data istri/suami yang berasal dari luar silsilah utama
          </p>
        </div>
        <Button leftIcon={<Plus size={18} />} onClick={handleAdd}>
          Tambah Pasangan
        </Button>
      </div>

      <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ flex: 1, maxWidth: '400px' }}>
            <Input 
              placeholder="Cari nama pasangan..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              leftIcon={<Search size={18} />}
              style={{ marginBottom: 0 }}
            />
          </div>
          <Button type="submit" variant="secondary">Cari</Button>
        </form>

        {!isLoading && data?.data && data.data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--color-text-secondary)', background: 'var(--color-surface-1)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--color-border)' }}>
            <Heart size={64} color="var(--color-border-strong)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>Belum Ada Data Pasangan</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto 1.5rem', fontSize: '0.875rem' }}>
              Database pasangan Anda masih kosong. Silakan tambahkan data istri/suami untuk dihubungkan ke silsilah utama.
            </p>
            <Button leftIcon={<UserPlus size={18} />} onClick={handleAdd}>
              Tambah Pasangan Sekarang
            </Button>
          </div>
        ) : (
          <>
            <Table 
              columns={columns}
              data={data?.data || []}
              isLoading={isLoading}
              onRowClick={handleEdit}
              pagination={{
                page: data?.pagination.page || 1,
                limit: data?.pagination.limit || 10,
                total: data?.pagination.total || 0,
                totalPages: data?.pagination.total_pages || 1,
                onPageChange: setPage
              }}
            />
            <p style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
              Klik baris pada tabel untuk mengedit data.
            </p>
          </>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingSpouse ? "Edit Data Pasangan" : "Tambah Pasangan Baru"}
      >
        <SpouseForm 
          initialData={editingSpouse}
          onCancel={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchSpouses();
          }}
        />
      </Modal>
    </div>
  );
};

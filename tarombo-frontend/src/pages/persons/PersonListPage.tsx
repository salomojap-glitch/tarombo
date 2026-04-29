import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Users, UserPlus } from 'lucide-react';
import { personService } from '../../services/personService';
import type { Person, PaginatedResponse } from '../../types';
import { Table } from '../../components/ui/Table';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { PersonForm } from '../../components/forms/PersonForm';

export const PersonListPage: React.FC = () => {
  const [data, setData] = useState<PaginatedResponse<Person> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const fetchPersons = async () => {
    setIsLoading(true);
    try {
      const res = await personService.getPersons({ page, limit: 10, name: search || undefined });
      setData(res);
    } catch (error) {
      console.error('Failed to fetch persons', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPersons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchPersons();
  };

  const columns = [
    { key: 'name', header: 'Nama Lengkap' },
    { key: 'marga', header: 'Marga' },
    { 
      key: 'gender', 
      header: 'Gender',
      render: (row: Person) => row.gender === 'male' ? 'Laki-laki' : 'Perempuan'
    },
    { 
      key: 'generation', 
      header: 'Gen',
      render: (row: Person) => row.generation || '-'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="text-gold" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Manajemen Orang</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
            Kelola data individu dalam silsilah
          </p>
        </div>
        <Button leftIcon={<Plus size={18} />} onClick={() => setIsModalOpen(true)}>
          Tambah Data
        </Button>
      </div>

      <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ flex: 1, maxWidth: '400px' }}>
            <Input 
              placeholder="Cari nama..." 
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
            <Users size={64} color="var(--color-border-strong)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.25rem', color: 'var(--color-text-primary)', marginBottom: '0.5rem' }}>Belum Ada Data Orang</h3>
            <p style={{ maxWidth: '400px', margin: '0 auto 1.5rem', fontSize: '0.875rem' }}>
              Database silsilah Anda masih kosong. Silakan tambahkan data orang pertama (leluhur) untuk memulai pohon silsilah Anda.
            </p>
            <Button leftIcon={<UserPlus size={18} />} onClick={() => setIsModalOpen(true)}>
              Tambah Data Sekarang
            </Button>
          </div>
        ) : (
          <Table 
            columns={columns}
            data={data?.data || []}
            isLoading={isLoading}
            onRowClick={(row) => navigate(`/persons/${row.id}`)}
            pagination={{
              page: data?.pagination.page || 1,
              limit: data?.pagination.limit || 10,
              total: data?.pagination.total || 0,
              totalPages: data?.pagination.total_pages || 1,
              onPageChange: setPage
            }}
          />
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Tambah Data Orang Baru"
        size="lg"
      >
        <PersonForm 
          onCancel={() => setIsModalOpen(false)}
          onSuccess={() => {
            setIsModalOpen(false);
            fetchPersons();
          }}
        />
      </Modal>
    </div>
  );
};

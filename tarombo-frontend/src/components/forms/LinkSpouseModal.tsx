import React, { useState } from 'react';
import { useToastStore } from '../../stores/toastStore';
import { personService } from '../../services/personService';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';

interface LinkSpouseModalProps {
  personId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export const LinkSpouseModal: React.FC<LinkSpouseModalProps> = ({ personId, onSuccess, onCancel }) => {
  const [spouseId, setSpouseId] = useState('');
  const [marriedAt, setMarriedAt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const addToast = useToastStore((state: any) => state.addToast);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spouseId) {
      addToast('ID Pasangan wajib diisi', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await personService.addSpouse(personId, {
        spouse_id: spouseId,
        married_at: marriedAt || null
      });
      addToast('Pasangan berhasil dihubungkan', 'success');
      onSuccess();
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Gagal menghubungkan pasangan', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
        Masukkan ID Pasangan (Spouse ID) yang sudah terdaftar di database untuk menghubungkannya.
      </p>

      <Input 
        label="ID Pasangan (Spouse ID) *" 
        value={spouseId} 
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpouseId(e.target.value)} 
        placeholder="Paste ID di sini..."
        required 
      />

      <Input 
        label="Tanggal Menikah (Opsional)" 
        type="date"
        value={marriedAt} 
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMarriedAt(e.target.value)} 
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isLoading}>Hubungkan</Button>
      </div>
    </form>
  );
};

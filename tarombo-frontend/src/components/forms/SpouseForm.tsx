import React, { useState } from 'react';
import { useToastStore } from '../../stores/toastStore';
import { spouseService } from '../../services/spouseService';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { CreateSpouseRequest, Spouse } from '../../types';

interface SpouseFormProps {
  initialData?: Spouse;
  onSuccess: () => void;
  onCancel: () => void;
}

export const SpouseForm: React.FC<SpouseFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<CreateSpouseRequest>({
    name: initialData?.name || '',
    marga: initialData?.marga || '',
    gender: initialData?.gender || 'female',
    birth_date: initialData?.birth_date ? initialData.birth_date.split('T')[0] : '',
    death_date: initialData?.death_date ? initialData.death_date.split('T')[0] : '',
    notes: initialData?.notes || ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const addToast = useToastStore((state: any) => state.addToast);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: CreateSpouseRequest) => ({
      ...prev,
      [name]: value === '' ? null : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (initialData) {
        await spouseService.updateSpouse(initialData.id, formData);
        addToast('Data pasangan berhasil diperbarui', 'success');
      } else {
        await spouseService.createSpouse(formData);
        addToast('Pasangan baru berhasil ditambahkan', 'success');
      }
      onSuccess();
    } catch (err: any) {
      addToast(err.response?.data?.message || 'Gagal menyimpan data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <Input 
          label="Nama Lengkap *" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          required 
        />
        <Input 
          label="Marga *" 
          name="marga" 
          value={formData.marga} 
          onChange={handleChange} 
          required 
        />
      </div>

      <div className="input-group">
        <label className="input-label">Jenis Kelamin *</label>
        <select 
          className="input-field" 
          name="gender" 
          value={formData.gender} 
          onChange={handleChange} 
          required
        >
          <option value="female">Perempuan (Istri)</option>
          <option value="male">Laki-laki (Suami)</option>
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <Input 
          label="Tanggal Lahir" 
          name="birth_date" 
          type="date" 
          value={formData.birth_date || ''} 
          onChange={handleChange} 
        />
        <Input 
          label="Tanggal Meninggal" 
          name="death_date" 
          type="date" 
          value={formData.death_date || ''} 
          onChange={handleChange} 
        />
      </div>

      <div className="input-group">
        <label className="input-label">Catatan Tambahan</label>
        <textarea 
          className="input-field" 
          name="notes" 
          rows={3} 
          style={{ height: 'auto', padding: '0.75rem' }}
          value={formData.notes || ''} 
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isLoading}>Simpan Data</Button>
      </div>
    </form>
  );
};

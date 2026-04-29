import React, { useState } from 'react';
import { useToastStore } from '../../stores/toastStore';
import { personService } from '../../services/personService';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import type { CreatePersonRequest, Person } from '../../types';

interface PersonFormProps {
  initialData?: Person;
  onSuccess: () => void;
  onCancel: () => void;
}

export const PersonForm: React.FC<PersonFormProps> = ({ initialData, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState<CreatePersonRequest>({
    name: initialData?.name || '',
    marga: initialData?.marga || '',
    gender: initialData?.gender || 'male',
    generation: initialData?.generation || undefined,
    child_order: initialData?.child_order || undefined,
    birth_date: initialData?.birth_date ? initialData.birth_date.split('T')[0] : '',
    birth_place: initialData?.birth_place || '',
    death_date: initialData?.death_date ? initialData.death_date.split('T')[0] : '',
    notes: initialData?.notes || '',
    father_id: initialData?.father_id || null,
    mother_id: initialData?.mother_id || null
  });

  const [isLoading, setIsLoading] = useState(false);
  const addToast = useToastStore((state: any) => state.addToast);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev: CreatePersonRequest) => ({
      ...prev,
      [name]: value === '' ? null : 
              (name === 'child_order' || name === 'generation') ? parseInt(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (initialData) {
        await personService.updatePerson(initialData.id, formData);
        addToast('Data orang berhasil diperbarui', 'success');
      } else {
        await personService.createPerson(formData);
        addToast('Orang baru berhasil ditambahkan', 'success');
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="input-group">
          <label className="input-label">Jenis Kelamin *</label>
          <select 
            className="input-field" 
            name="gender" 
            value={formData.gender} 
            onChange={handleChange} 
            required
          >
            <option value="male">Laki-laki (Pria)</option>
            <option value="female">Perempuan (Wanita)</option>
          </select>
        </div>
        
        <Input 
          label="Generasi (Gen ke-)" 
          name="generation" 
          type="number" 
          min="1"
          value={formData.generation || ''} 
          onChange={handleChange} 
        />
        
        <Input 
          label="Anak Ke-" 
          name="child_order" 
          type="number" 
          min="1"
          value={formData.child_order || ''} 
          onChange={handleChange} 
        />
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
          label="Tempat Lahir" 
          name="birth_place" 
          value={formData.birth_place || ''} 
          onChange={handleChange} 
        />
      </div>

      <Input 
        label="Tanggal Meninggal (Jika ada)" 
        name="death_date" 
        type="date" 
        value={formData.death_date || ''} 
        onChange={handleChange} 
      />

      {/* Advanced: Parent ID Fields (Simplistic implementation for now without search) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <Input 
          label="ID Ayah (Opsional)" 
          name="father_id" 
          placeholder="Paste ID Ayah"
          value={formData.father_id || ''} 
          onChange={handleChange} 
        />
        <Input 
          label="ID Ibu (Opsional)" 
          name="mother_id" 
          placeholder="Paste ID Ibu"
          value={formData.mother_id || ''} 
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
          placeholder="Misal: Info pekerjaan, gelar, dll."
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <Button type="button" variant="ghost" onClick={onCancel}>Batal</Button>
        <Button type="submit" isLoading={isLoading}>Simpan Data</Button>
      </div>
    </form>
  );
};

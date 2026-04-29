import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import { useTreeStore } from '../../stores/treeStore';
import { personService } from '../../services/personService';
import type { FamilyTreeData } from '../../types';
import { FamilyTreeCanvas, type TreeCanvasRef } from '../../components/tree/FamilyTreeCanvas';
import { TreeControls } from '../../components/tree/TreeControls';
import { PersonInfoPanel } from '../../components/tree/PersonInfoPanel';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import styles from './TreeView.module.css';

export const TreeViewPage: React.FC = () => {
  const { rootPersonId, setRootPersonId, setSelectedPersonId } = useTreeStore();
  const [treeData, setTreeData] = useState<FamilyTreeData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const canvasRef = useRef<TreeCanvasRef>(null);

  // Canvas incremental update callback
  const handleDataUpdate = useCallback((updated: FamilyTreeData) => {
    setTreeData(updated);
  }, []);

  // Initialize with first person if empty
  useEffect(() => {
    if (!rootPersonId) {
      personService.getPersons({ limit: 1 })
        .then(res => {
          if (res.data && res.data.length > 0) {
            setRootPersonId(res.data[0].id);
          } else {
            setError('Tidak ada data silsilah. Silakan tambahkan data orang terlebih dahulu.');
          }
        })
        .catch(() => setError('Gagal terhubung ke server.'));
    }
  }, [rootPersonId, setRootPersonId]);

  // Fetch root tree (depth=3 initial, smart load handles the rest)
  useEffect(() => {
    if (!rootPersonId) return;
    let alive = true;
    
    const fetchTree = async () => {
      setIsLoading(true);
      setError(null);
      setTreeData(null);
      try {
        const d = await personService.getFamilyTree(rootPersonId, 3);
        if (alive) {
          setTreeData(d);
        }
      } catch (err: any) {
        if (alive) setError(err.response?.data?.message || 'Gagal memuat pohon silsilah.');
      } finally {
        if (alive) setIsLoading(false);
      }
    };
    
    fetchTree();
    return () => { alive = false; };
  }, [rootPersonId]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    try {
      const res = await personService.getPersons({ name: searchQuery, limit: 1 });
      if (res.data && res.data.length > 0) {
        setRootPersonId(res.data[0].id);
        setSelectedPersonId(res.data[0].id);
        setSearchQuery('');
      } else {
        setError(`Tidak ditemukan: "${searchQuery}"`);
      }
    } catch { setError('Pencarian gagal.'); }
    finally { setIsLoading(false); }
  };

  return (
    <div className={styles.treeContainer}>
      <div className={styles.treeHeader}>
        <div>
          <h1 className="text-gold">Pohon Silsilah</h1>
          <p>Klik node untuk detail. Gunakan mouse (scroll & drag) untuk menelusuri silsilah secara otomatis.</p>
        </div>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Input
            placeholder="Cari nama (Jadikan Pusat)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            leftIcon={<Search size={18} />}
          />
          <Button type="submit" disabled={isLoading}>Cari</Button>
        </form>
      </div>

      <div className={`${styles.canvasArea} glass`}>
        {isLoading && !treeData && (
          <div className={styles.loadingOverlay}>
            <LoadingSpinner size="xl" color="var(--color-gold)" />
            <p>Memuat Silsilah...</p>
          </div>
        )}
        
        {/* If loading but we have old treeData, we can show a subtle indicator instead of full overlay */}
        {isLoading && treeData && (
          <div style={{ position: 'absolute', top: 20, right: 20, zIndex: 100 }}>
            <LoadingSpinner size="sm" color="var(--color-gold)" />
          </div>
        )}

        {error && !isLoading && (
          <div className={styles.errorOverlay}>
            <AlertCircle size={48} className="text-error" />
            <h3>Oops!</h3>
            <p>{error}</p>
          </div>
        )}

        {!error && treeData && (
          <>
            <FamilyTreeCanvas data={treeData} onDataUpdate={handleDataUpdate} ref={canvasRef} />
            <TreeControls
              onZoomIn={() => canvasRef.current?.zoomIn()}
              onZoomOut={() => canvasRef.current?.zoomOut()}
              onFitScreen={() => canvasRef.current?.fitScreen()}
            />
          </>
        )}

        <PersonInfoPanel />
      </div>
    </div>
  );
};

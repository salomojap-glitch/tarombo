import React from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import styles from './TreeComponents.module.css';

interface TreeControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitScreen: () => void;
}

export const TreeControls: React.FC<TreeControlsProps> = ({ onZoomIn, onZoomOut, onFitScreen }) => {
  return (
    <div className={`${styles.treeControls} glass-strong fade-in-up`}>
      <div className={styles.controlGroup}>
        <button className={styles.controlBtn} onClick={onZoomIn} title="Zoom In">
          <ZoomIn size={20} />
        </button>
        <div className={styles.divider} />
        <button className={styles.controlBtn} onClick={onZoomOut} title="Zoom Out">
          <ZoomOut size={20} />
        </button>
        <div className={styles.divider} />
        <button className={styles.controlBtn} onClick={onFitScreen} title="Fit to Screen">
          <Maximize size={20} />
        </button>
      </div>
      <p className={styles.scrollHint}>Scroll di atas node untuk navigasi</p>
    </div>
  );
};

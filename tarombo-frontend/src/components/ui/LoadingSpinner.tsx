import React from 'react';
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  color,
  className = '' 
}) => {
  const sizeClass = `spinner-${size}`;
  const style = color ? { borderTopColor: color, borderLeftColor: color } : {};

  return (
    <div className={`spinner-container ${className}`}>
      <div className={`spinner ${sizeClass}`} style={style}></div>
    </div>
  );
};

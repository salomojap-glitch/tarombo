import React from 'react';
import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToastStore, type Toast } from '../../stores/toastStore';
import './Toast.css';

const ToastIcon = ({ type }: { type: Toast['type'] }) => {
  switch (type) {
    case 'success': return <CheckCircle className="toast-icon success" size={20} />;
    case 'error': return <AlertCircle className="toast-icon error" size={20} />;
    case 'warning': return <AlertTriangle className="toast-icon warning" size={20} />;
    case 'info':
    default: return <Info className="toast-icon info" size={20} />;
  }
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast-item toast-${toast.type} fade-in-up`}>
          <ToastIcon type={toast.type} />
          <p className="toast-message">{toast.message}</p>
          <button className="toast-close" onClick={() => removeToast(toast.id)}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

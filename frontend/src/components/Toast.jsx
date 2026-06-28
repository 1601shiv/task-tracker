import React, { useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react';

const ToastItem = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(toast.id);
    }, toast.duration || 5000);

    return () => clearTimeout(timer);
  }, [toast, onClose]);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle size={18} className="text-completed" style={{ color: '#10b981' }} />;
      case 'error':
        return <AlertTriangle size={18} className="text-high" style={{ color: '#ef4444' }} />;
      default:
        return <Info size={18} className="text-progress" style={{ color: '#06b6d4' }} />;
    }
  };

  return (
    <div className={`toast glass-panel ${toast.type || 'info'}`} onClick={() => onClose(toast.id)}>
      {getIcon()}
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" aria-label="Close message">
        <X size={14} />
      </button>
    </div>
  );
};

export const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>
  );
};

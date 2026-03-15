import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export type ToastType = 'success' | 'error';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;

  return (
    <div className={`toast toast-${type}`}>
      <Icon size={20} className={type === 'success' ? 'text-success' : 'text-danger'} />
      <span className="flex-1 font-medium">{message}</span>
      <button onClick={onClose} className="p-1 hover:bg-black/5 rounded">
        <X size={16} className="text-text-muted" />
      </button>
    </div>
  );
};

export default Toast;

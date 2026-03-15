import React from 'react';
import ReactDOM from 'react-dom';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'warning';
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
  variant = 'danger',
}) => {
  if (!isOpen) return null;

  const confirmClass = variant === 'danger'
    ? 'bg-danger hover:bg-red-600 text-white'
    : 'bg-warning hover:bg-amber-600 text-white';

  return ReactDOM.createPortal(
    <div className="overlay" onClick={onCancel}>
      <div className="confirm-modal" onClick={e => e.stopPropagation()}>
        <div className={`mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center ${variant === 'danger' ? 'bg-red-50 text-danger' : 'bg-amber-50 text-warning'}`}>
          <AlertTriangle size={28} />
        </div>
        <h3 className="text-xl font-bold mb-2">{title}</h3>
        <p className="text-text-muted mb-6 text-sm">{message}</p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="btn-outline flex-1 py-3 text-sm"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 py-3 rounded-md text-sm font-semibold transition-colors ${confirmClass}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmModal;

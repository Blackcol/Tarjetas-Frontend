import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardService } from '../api/services';
import type { Card, CardType, CardResponse } from '../types';
import { useCardsHistory } from '../hooks/useCardsHistory';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Modal from '../components/Modal';
import Toast, { type ToastType } from '../components/Toast';

// Mapeo de nombres de campo del backend a español
const FIELD_LABELS: Record<string, string> = {
  pan: 'pan',
  cardholder: 'titular',
  nationalId: 'cedula',
  type: 'tipo',
  phone: 'telefono',
};

type FieldErrors = Record<string, string>;

const CreateCard: React.FC = () => {
  const navigate = useNavigate();
  const { addCardToHistory } = useCardsHistory();
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<CardResponse | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [formData, setFormData] = useState<Card>({
    pan: '',
    titular: '',
    cedula: '',
    tipo: 'Crédito',
    telefono: '',
  });

  const validateFrontend = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (!formData.pan.trim()) {
      errors.pan = 'El PAN es obligatorio';
    } else if (!/^\d+$/.test(formData.pan)) {
      errors.pan = 'El PAN debe contener solo números';
    } else if (formData.pan.length < 16 || formData.pan.length > 19) {
      errors.pan = 'El PAN debe tener entre 16 y 19 dígitos';
    }

    if (!formData.titular.trim()) {
      errors.titular = 'El titular es obligatorio';
    }

    if (!formData.cedula.trim()) {
      errors.cedula = 'La cédula es obligatoria';
    } else if (formData.cedula.length < 10 || formData.cedula.length > 15) {
      errors.cedula = 'La cédula debe tener entre 10 y 15 caracteres';
    }

    if (!formData.telefono.trim()) {
      errors.telefono = 'El teléfono es obligatorio';
    } else if (!/^\d{10}$/.test(formData.telefono)) {
      errors.telefono = 'El teléfono debe tener exactamente 10 dígitos numéricos';
    }

    return errors;
  };

  const mapBackendErrors = (backendErrors: Record<string, string>): FieldErrors => {
    const mapped: FieldErrors = {};
    for (const [key, msg] of Object.entries(backendErrors)) {
      const frontendKey = FIELD_LABELS[key] || key;
      mapped[frontendKey] = msg;
    }
    return mapped;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    const frontendErrors = validateFrontend();
    if (Object.keys(frontendErrors).length > 0) {
      setFieldErrors(frontendErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await cardService.createCard(formData);
      if (response.codigo === '00') {
        setSuccessData(response);
        addCardToHistory(response);
        setIsModalOpen(true);
        setFormData({ pan: '', titular: '', cedula: '', tipo: 'Crédito', telefono: '' });
        setFormKey(k => k + 1);
      } else {
        setToast({ message: response.mensaje, type: 'error' });
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response: { data: { mensaje?: string; errores?: Record<string, string>; codigo?: string } } };
        const data = axiosError.response?.data;

        if (data?.codigo === '03' && data?.errores) {
          setFieldErrors(mapBackendErrors(data.errores));
          setToast({ message: data.mensaje || 'Error de validación', type: 'error' });
        } else {
          setToast({ message: data?.mensaje || 'Error al conectar con el servidor', type: 'error' });
        }
      } else {
        setToast({ message: 'Error al conectar con el servidor', type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors(prev => { const n = { ...prev }; delete n[field]; return n; });
    }
  };

  return (
    <div className="container max-w-2xl">
      <div className="card">
        <h2 className="text-3xl mb-2">Registrar Nueva Tarjeta</h2>
        <p className="text-text-muted mb-8">Complete la información para emitir un nuevo producto financiero.</p>

        <form key={formKey} onSubmit={handleSubmit} className="grid grid-cols-1 gap-6" noValidate>
          <div className="grid grid-cols-1 gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Número de Tarjeta (PAN)</label>
            <input
              type="text"
              maxLength={19}
              placeholder="1234567890123456"
              className={fieldErrors.pan ? 'input-error' : ''}
              value={formData.pan}
              onChange={e => { setFormData({ ...formData, pan: e.target.value }); clearFieldError('pan'); }}
            />
            {fieldErrors.pan && <p className="field-error">{fieldErrors.pan}</p>}
          </div>

          <div className="grid grid-cols-1 gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Titular de la Tarjeta</label>
            <input
              type="text"
              placeholder="Nombre Completo"
              className={fieldErrors.titular ? 'input-error' : ''}
              value={formData.titular}
              onChange={e => { setFormData({ ...formData, titular: e.target.value }); clearFieldError('titular'); }}
            />
            {fieldErrors.titular && <p className="field-error">{fieldErrors.titular}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid grid-cols-1 gap-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Cédula</label>
              <input
                type="text"
                maxLength={15}
                placeholder="Documento Identidad"
                className={fieldErrors.cedula ? 'input-error' : ''}
                value={formData.cedula}
                onChange={e => { setFormData({ ...formData, cedula: e.target.value }); clearFieldError('cedula'); }}
              />
              {fieldErrors.cedula && <p className="field-error">{fieldErrors.cedula}</p>}
            </div>
            <div className="grid grid-cols-1 gap-2">
              <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Tipo</label>
              <select
                value={formData.tipo}
                onChange={e => setFormData({ ...formData, tipo: e.target.value as CardType })}
              >
                <option value="Crédito">Crédito</option>
                <option value="Débito">Débito</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Teléfono</label>
            <input
              type="text"
              maxLength={10}
              placeholder="Número de contacto"
              className={fieldErrors.telefono ? 'input-error' : ''}
              value={formData.telefono}
              onChange={e => { setFormData({ ...formData, telefono: e.target.value }); clearFieldError('telefono'); }}
            />
            {fieldErrors.telefono && <p className="field-error">{fieldErrors.telefono}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-4"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Registrar Tarjeta'}
          </button>
        </form>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tarjeta Registrada"
      >
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle2 size={64} className="text-success" />
          </div>
          <p className="text-text-muted mb-8">
            La tarjeta ha sido creada con estado pendiente. Para activarla, enrólela con el número de validación mostrado a continuación.
          </p>

          {successData && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-text-muted">PAN Enmascarado:</span>
                <span className="font-mono font-bold text-primary">{successData.pan}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-text-muted">Identificador:</span>
                <span className="font-mono text-xs">{successData.identificador}</span>
              </div>
              <div className="flex justify-between pt-4 mt-2 border-t border-gray-200">
                <span className="font-bold text-primary">Número de Validación:</span>
                <span className="text-2xl font-bold text-accent">{successData.numeroValidacion}</span>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button onClick={() => navigate('/tarjetas')} className="btn-outline flex-1">
              Ver Tarjetas
            </button>
            <button
              onClick={() => navigate('/tarjetas/enrolar', { state: { id: successData?.identificador } })}
              className="btn-primary flex-1"
            >
              Enrolar Ahora
            </button>
          </div>
        </div>
      </Modal>

      {toast && (
        <div className="toast-container">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
};

export default CreateCard;

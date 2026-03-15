import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cardService } from '../api/services';
import { Loader2, ShieldCheck } from 'lucide-react';
import Toast, { type ToastType } from '../components/Toast';

type FieldErrors = Record<string, string>;

const EnrollCard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialId = location.state?.id || '';

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [formData, setFormData] = useState({
    identificador: initialId,
    numeroValidacion: '',
  });

  const validateFrontend = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (!formData.identificador.trim()) {
      errors.identificador = 'El identificador es obligatorio';
    }

    if (!formData.numeroValidacion.trim()) {
      errors.numeroValidacion = 'El número de validación es obligatorio';
    } else {
      const num = parseInt(formData.numeroValidacion);
      if (isNaN(num) || num < 1 || num > 100) {
        errors.numeroValidacion = 'Debe ser un número entre 1 y 100';
      }
    }

    return errors;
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
      const response = await cardService.enrollCard({
        identificador: formData.identificador,
        numeroValidacion: parseInt(formData.numeroValidacion),
      });

      if (response.codigo === '00') {
        setSuccess(true);
      } else {
        setToast({ message: response.mensaje, type: 'error' });
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response: { data: { mensaje?: string; codigo?: string } } };
        const data = axiosError.response?.data;
        setToast({ message: data?.mensaje || 'Error al enrolar la tarjeta', type: 'error' });
      } else {
        setToast({ message: 'Error al enrolar la tarjeta', type: 'error' });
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

  if (success) {
    return (
      <div className="container max-w-xl">
        <div className="card text-center py-12">
          <div className="flex justify-center mb-6">
            <ShieldCheck size={64} className="text-success" />
          </div>
          <h2 className="text-3xl mb-4">Tarjeta Activada</h2>
          <p className="text-text-muted mb-8">
            La tarjeta fue enrolada correctamente y ya está habilitada para realizar transacciones.
          </p>
          <button onClick={() => navigate('/tarjetas')} className="btn-primary w-full">
            Volver a Mis Tarjetas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-xl">
      <div className="card">
        <h2 className="text-2xl mb-2">Enrolar Tarjeta</h2>
        <p className="text-text-muted mb-8">Ingrese el código de validación recibido al momento de crear la tarjeta.</p>

        <form onSubmit={handleSubmit} className="grid gap-6" noValidate>
          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Identificador de Tarjeta</label>
            <input
              type="text"
              placeholder="Hash del sistema"
              value={formData.identificador}
              readOnly={!!initialId}
              className={`${initialId ? 'bg-gray-50' : ''} ${fieldErrors.identificador ? 'input-error' : ''}`}
              onChange={e => { setFormData({ ...formData, identificador: e.target.value }); clearFieldError('identificador'); }}
            />
            {fieldErrors.identificador && <p className="field-error">{fieldErrors.identificador}</p>}
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Número de Validación</label>
            <input
              type="number"
              placeholder="Ej: 85"
              min={1}
              max={100}
              className={fieldErrors.numeroValidacion ? 'input-error' : ''}
              value={formData.numeroValidacion}
              onChange={e => { setFormData({ ...formData, numeroValidacion: e.target.value }); clearFieldError('numeroValidacion'); }}
            />
            {fieldErrors.numeroValidacion && <p className="field-error">{fieldErrors.numeroValidacion}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Activar Tarjeta'}
          </button>
        </form>
      </div>

      {toast && (
        <div className="toast-container">
          <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
        </div>
      )}
    </div>
  );
};

export default EnrollCard;

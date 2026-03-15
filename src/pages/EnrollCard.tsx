import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cardService } from '../api/services';
import { Loader2, ShieldCheck } from 'lucide-react';
import Toast, { type ToastType } from '../components/Toast';

const EnrollCard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialId = location.state?.id || '';

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);

  const [formData, setFormData] = useState({
    identificador: initialId,
    numeroValidacion: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        const axiosError = err as { response: { data: { mensaje: string } } };
        setToast({ message: axiosError.response?.data?.mensaje || 'Error al enrolar la tarjeta', type: 'error' });
      } else {
        setToast({ message: 'Error al enrolar la tarjeta', type: 'error' });
      }
    } finally {
      setLoading(false);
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

        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Identificador de Tarjeta</label>
            <input
              type="text"
              required
              placeholder="Hash del sistema"
              value={formData.identificador}
              readOnly={!!initialId}
              className={initialId ? 'bg-gray-50' : ''}
              onChange={e => setFormData({ ...formData, identificador: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Número de Validación</label>
            <input
              type="number"
              required
              placeholder="Ej: 85"
              value={formData.numeroValidacion}
              onChange={e => setFormData({ ...formData, numeroValidacion: e.target.value })}
            />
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

      {/* Toast notification */}
      {toast && (
        <div className="toast-container">
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        </div>
      )}
    </div>
  );
};

export default EnrollCard;

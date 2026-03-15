import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { transactionService } from '../api/services';
import type { TransactionRequest, TransactionResponse } from '../types';
import { CheckCircle2, Loader2, CreditCard, Banknote } from 'lucide-react';
import Modal from '../components/Modal';
import Toast, { type ToastType } from '../components/Toast';

const CreateTransaction: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialId = location.state?.id || '';
  const panEnmascarado = location.state?.pan || '';
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<TransactionResponse & { totalCompra: number } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const [formData, setFormData] = useState<TransactionRequest>({
    identificador: initialId,
    numeroReferencia: Math.floor(100000 + Math.random() * 900000).toString(),
    totalCompra: 0,
    direccionCompra: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await transactionService.createTransaction(formData);

      if (response.codigo === '00' && response.estadoTransaccion === 'Aprobada') {
        setSuccess({ ...response, totalCompra: formData.totalCompra });
        setIsModalOpen(true);
        const history = JSON.parse(localStorage.getItem('tx_history') || '[]');
        localStorage.setItem('tx_history', JSON.stringify([{
          ...formData,
          ...response,
          fecha: new Date().toISOString()
        }, ...history]));

        setFormData({
          identificador: initialId,
          numeroReferencia: Math.floor(100000 + Math.random() * 900000).toString(),
          totalCompra: 0,
          direccionCompra: '',
        });
        setFormKey(k => k + 1);
      } else {
        setToast({ message: response.mensaje || 'La transacción fue rechazada', type: 'error' });
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response: { data: { mensaje: string } } };
        setToast({ message: axiosError.response?.data?.mensaje || 'Error al procesar el pago', type: 'error' });
      } else {
        setToast({ message: 'Error al procesar el pago', type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-xl">
      <div className="card">
        <h2 className="text-3xl mb-2">Realizar Pago</h2>
        <p className="text-text-muted mb-8">Complete los detalles de la compra a continuación.</p>
        
        <form key={formKey} onSubmit={handleSubmit} className="grid gap-6">
          <div className="bg-slate-50 p-5 rounded-2xl flex items-center gap-4 border border-slate-100">
            <div className="bg-primary text-white p-3 rounded-xl shadow-sm">
              <CreditCard size={24} />
            </div>
            <div>
              <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest mb-1">Tarjeta Seleccionada</p>
              <p className="font-mono font-bold text-primary tracking-tight">{panEnmascarado || 'ID: ' + initialId.substring(0, 10) + '...'}</p>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Número de Referencia</label>
            <input
              type="text"
              required
              maxLength={6}
              minLength={6}
              value={formData.numeroReferencia}
              onChange={e => setFormData({ ...formData, numeroReferencia: e.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Monto Total</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', fontWeight: 700, fontSize: '1.1rem', pointerEvents: 'none' }}>$</span>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                style={{ paddingLeft: '40px', fontSize: '1.1rem', fontWeight: 600 }}
                placeholder="0.00"
                value={formData.totalCompra || ''}
                onChange={e => setFormData({ ...formData, totalCompra: parseFloat(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Dirección / Establecimiento</label>
            <input
              type="text"
              required
              placeholder="Ej: Amazon, Restaurante, etc."
              value={formData.direccionCompra}
              onChange={e => setFormData({ ...formData, direccionCompra: e.target.value })}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || !formData.identificador} 
            className="btn-primary w-full mt-4"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (
              <>
                <Banknote size={20} />
                <span>Procesar Pago</span>
              </>
            )}
          </button>
          
          {!formData.identificador && (
            <p className="text-sm text-center text-danger font-medium">Debe seleccionar una tarjeta desde la sección "Tarjetas" para pagar.</p>
          )}
        </form>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Pago Aprobado"
      >
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <CheckCircle2 size={64} className="text-success" />
          </div>
          <p className="text-text-muted mb-8">
            La transacción fue procesada y aprobada. Puede consultarla en el historial de pagos.
          </p>
          
          {success && (
            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-text-muted">Referencia:</span>
                <span className="font-bold text-primary">{success.numeroReferencia}</span>
              </div>
              <div className="flex justify-between mb-2">
                <span className="text-text-muted">Total:</span>
                <span className="font-bold text-accent text-xl">${success.totalCompra.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
                <span className="text-text-muted text-sm uppercase font-bold tracking-wider">Estado:</span>
                <span className="badge badge-success">Aprobada</span>
              </div>
            </div>
          )}

          <div className="flex gap-4">
            <button onClick={() => navigate('/transacciones')} className="btn-primary w-full">
              Ver Historial de Pagos
            </button>
            <button onClick={() => setIsModalOpen(false)} className="btn-outline w-full">
              Realizar Otro Pago
            </button>
          </div>
        </div>
      </Modal>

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

export default CreateTransaction;

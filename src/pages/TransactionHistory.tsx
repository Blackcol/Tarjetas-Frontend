import React, { useState, useEffect } from 'react';
import { cardService } from '../api/services';
import { transactionService } from '../api/services';
import { History, XCircle, Clock, Loader2, ArrowDownCircle, AlertTriangle, Trash2 } from 'lucide-react';
import type { TransactionResponse, TransactionStatus } from '../types';
import Toast, { type ToastType } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

interface TxHistoryItem extends TransactionResponse {
  identificador: string;
  totalCompra: number;
  direccionCompra: string;
  fecha: string;
}

const TransactionHistoryList: React.FC = () => {
  const [history, setHistory] = useState<TxHistoryItem[]>(() => {
    const saved = localStorage.getItem('tx_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [loading, setLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [confirmAnular, setConfirmAnular] = useState<TxHistoryItem | null>(null);
  const [invalidCards, setInvalidCards] = useState<Set<string>>(new Set());
  const [confirmClear, setConfirmClear] = useState(false);

  // Verificar qué tarjetas asociadas aún existen en BD
  useEffect(() => {
    const uniqueIds = [...new Set(history.map(tx => tx.identificador))];
    uniqueIds.forEach(async (id) => {
      try {
        await cardService.getCard(id);
      } catch {
        setInvalidCards(prev => new Set(prev).add(id));
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAnular = async (tx: TxHistoryItem) => {
    setConfirmAnular(null);
    setLoading(tx.numeroReferencia);
    try {
      const res = await transactionService.anularTransaction({
        identificador: tx.identificador,
        numeroReferencia: tx.numeroReferencia,
        totalCompra: tx.totalCompra
      });

      if (res.codigo === '00') {
        const updated = history.map(item =>
          item.numeroReferencia === tx.numeroReferencia
            ? { ...item, estadoTransaccion: 'Anulada' as TransactionStatus, mensaje: res.mensaje }
            : item
        );
        setHistory(updated);
        localStorage.setItem('tx_history', JSON.stringify(updated));
        setToast({ message: `Transacción Ref. ${tx.numeroReferencia} anulada — el monto será revertido`, type: 'success' });
      } else {
        setToast({ message: res.mensaje, type: 'error' });
      }
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response: { data: { mensaje: string } } };
        setToast({ message: axiosError.response?.data?.mensaje || 'Error al anular transacción', type: 'error' });
      } else {
        setToast({ message: 'Error al anular transacción', type: 'error' });
      }
    } finally {
      setLoading(null);
    }
  };

  const handleClearInvalid = () => {
    setConfirmClear(false);
    const valid = history.filter(tx => !invalidCards.has(tx.identificador));
    setHistory(valid);
    localStorage.setItem('tx_history', JSON.stringify(valid));
    setToast({ message: 'Transacciones sin respaldo en BD eliminadas del historial', type: 'success' });
  };

  const isRecent = (dateStr: string) => {
    const txDate = new Date(dateStr);
    const now = new Date();
    const diffMins = (now.getTime() - txDate.getTime()) / 1000 / 60;
    return diffMins < 5;
  };

  const hasInvalidTx = history.some(tx => invalidCards.has(tx.identificador));

  return (
    <div className="container">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl mb-2">Historial de Transacciones</h1>
          <p className="text-text-muted">Consulte y gestione sus pagos realizados recientemente.</p>
        </div>
        {hasInvalidTx && (
          <button
            onClick={() => setConfirmClear(true)}
            className="btn-outline border-danger text-danger hover:bg-red-50 flex items-center gap-2 text-sm"
          >
            <Trash2 size={16} /> Limpiar inválidas
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="card text-center py-16">
          <div className="bg-gray-50 p-4 rounded-full w-fit mx-auto mb-4 text-text-muted">
            <History size={48} />
          </div>
          <h3 className="text-xl mb-2">No hay transacciones registradas</h3>
          <p className="text-text-muted">Sus pagos aparecerán aquí una vez que comience a utilizar sus tarjetas.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {history.map((tx) => {
            const isInvalid = invalidCards.has(tx.identificador);

            return (
              <div
                key={tx.numeroReferencia}
                className="card flex items-center justify-between"
                style={isInvalid ? { opacity: 0.6, borderColor: 'var(--color-danger)' } : undefined}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${
                    isInvalid ? 'bg-red-50 text-danger' :
                    tx.estadoTransaccion === 'Anulada' ? 'bg-red-50 text-danger' : 'bg-green-50 text-success'
                  }`}>
                    {isInvalid ? <AlertTriangle size={24} /> :
                     tx.estadoTransaccion === 'Anulada' ? <XCircle size={24} /> : <ArrowDownCircle size={24} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">
                      {tx.direccionCompra} <span className="text-sm font-normal text-text-muted ml-2">Ref: {tx.numeroReferencia}</span>
                    </h4>
                    <p className="text-sm text-text-muted flex items-center gap-1">
                      <Clock size={14} /> {new Date(tx.fecha).toLocaleString()}
                    </p>
                    {isInvalid && (
                      <p className="text-xs text-danger font-medium mt-1">
                        La tarjeta asociada ya no existe en la base de datos
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <div className="text-right">
                    <p className="text-xl font-bold text-primary">${tx.totalCompra.toLocaleString()}</p>
                    <span className={`badge ${
                      isInvalid ? 'badge-danger' :
                      tx.estadoTransaccion === 'Anulada' ? 'badge-danger' : 'badge-success'
                    }`}>
                      {isInvalid ? 'Sin respaldo en BD' : tx.estadoTransaccion}
                    </span>
                  </div>

                  {!isInvalid && tx.estadoTransaccion === 'Aprobada' && isRecent(tx.fecha) && (
                    <button
                      onClick={() => setConfirmAnular(tx)}
                      disabled={loading === tx.numeroReferencia}
                      className="btn-outline border-danger text-danger hover:bg-red-50 py-2 px-4 text-sm"
                    >
                      {loading === tx.numeroReferencia ? <Loader2 className="animate-spin" size={16} /> : 'Anular'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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

      {/* Confirm anular modal */}
      <ConfirmModal
        isOpen={!!confirmAnular}
        title="Anular Transacción"
        message={`¿Desea anular la transacción con referencia ${confirmAnular?.numeroReferencia} por $${confirmAnular?.totalCompra.toLocaleString()}?`}
        confirmLabel="Sí, Anular"
        cancelLabel="Cancelar"
        onConfirm={() => confirmAnular && handleAnular(confirmAnular)}
        onCancel={() => setConfirmAnular(null)}
        variant="warning"
      />

      {/* Confirm limpiar inválidas */}
      <ConfirmModal
        isOpen={confirmClear}
        title="Limpiar Transacciones Inválidas"
        message="Se eliminarán del historial todas las transacciones cuya tarjeta ya no existe en la base de datos."
        confirmLabel="Sí, Limpiar"
        cancelLabel="Cancelar"
        onConfirm={handleClearInvalid}
        onCancel={() => setConfirmClear(false)}
        variant="danger"
      />
    </div>
  );
};

export default TransactionHistoryList;

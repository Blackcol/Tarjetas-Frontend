import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cardService } from '../api/services';
import { useCardsHistory } from '../hooks/useCardsHistory';
import type { Card } from '../types';
import {
  CreditCard,
  Trash2,
  ShieldCheck,
  Plus,
  Loader2,
  PlusCircle,
  AlertTriangle,
} from 'lucide-react';
import Toast, { type ToastType } from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';

const NOT_FOUND = '__NOT_FOUND__';

const CardList: React.FC = () => {
  const navigate = useNavigate();
  const { cards: history, removeCardFromHistory } = useCardsHistory();
  const [cardsDetails, setCardsDetails] = useState<Record<string, Card | typeof NOT_FOUND>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const fetchCardDetails = async (id: string) => {
    setLoading(prev => ({ ...prev, [id]: true }));
    try {
      const details = await cardService.getCard(id);
      setCardsDetails(prev => ({ ...prev, [id]: details }));
    } catch {
      setCardsDetails(prev => ({ ...prev, [id]: NOT_FOUND }));
    } finally {
      setLoading(prev => ({ ...prev, [id]: false }));
    }
  };

  useEffect(() => {
    history.forEach(card => {
      if (!cardsDetails[card.identificador]) {
        fetchCardDetails(card.identificador);
      }
    });
  }, [history]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (id: string) => {
    setConfirmDelete(null);
    setDeleting(id);
    try {
      const res = await cardService.deleteCard(id);
      if (res.codigo === '00') {
        fetchCardDetails(id);
        setToast({ message: 'La tarjeta fue inactivada y ya no podrá realizar transacciones', type: 'success' });
      } else {
        setToast({ message: res.mensaje, type: 'error' });
      }
    } catch {
      setToast({ message: 'Error al procesar la solicitud', type: 'error' });
    } finally {
      setDeleting(null);
    }
  };

  const handleRemoveFromList = (id: string) => {
    setConfirmRemove(null);
    removeCardFromHistory(id);
    setToast({ message: 'Tarjeta eliminada del historial local', type: 'success' });
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'Enrolada': return <span className="badge badge-success">Enrolada</span>;
      case 'CREADA': return <span className="badge badge-warning">Pendiente Enrolar</span>;
      case 'INACTIVA': return <span className="badge badge-danger">Inactiva</span>;
      default: return <span className="badge badge-info">{status || 'Cargando...'}</span>;
    }
  };

  return (
    <div className="container">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl mb-2">Mis Tarjetas</h1>
          <p className="text-text-muted">Administre y consulte el estado de sus productos bancarios.</p>
        </div>
        <button onClick={() => navigate('/tarjetas/nueva')} className="btn-primary flex items-center gap-2">
          <Plus size={20} /> Nueva Tarjeta
        </button>
      </div>

      {history.length === 0 ? (
        <div className="card text-center py-16">
          <div className="bg-gray-50 p-4 rounded-full w-fit mx-auto mb-4 text-text-muted">
            <CreditCard size={48} />
          </div>
          <h3 className="text-xl mb-2">No hay tarjetas registradas</h3>
          <p className="text-text-muted mb-8">Comience por añadir su primera tarjeta al sistema.</p>
          <button onClick={() => navigate('/tarjetas/nueva')} className="btn-outline">
            Registrar Ahora
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {history.map((card) => {
            const detail = cardsDetails[card.identificador];
            const isLoading = loading[card.identificador];
            const notFound = detail === NOT_FOUND;
            const details = notFound ? undefined : detail as Card | undefined;

            if (notFound) {
              return (
                <div key={card.identificador} className="card flex items-center justify-between" style={{ opacity: 0.6, borderColor: 'var(--color-danger)' }}>
                  <div className="flex items-center gap-6">
                    <div className="p-4 rounded-xl bg-red-50 text-danger">
                      <AlertTriangle size={32} />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-bold">{card.pan}</h3>
                        <span className="badge badge-danger">No existe en BD</span>
                      </div>
                      <p className="text-sm text-danger">
                        Esta tarjeta ya no existe en la base de datos. Puede eliminarla del historial.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setConfirmRemove(card.identificador)}
                    className="p-2 text-danger hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar del historial"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              );
            }

            return (
              <div key={card.identificador} className="card flex items-center justify-between hover:border-gray-300 transition-colors">
                <div className="flex items-center gap-6">
                  <div className={`p-4 rounded-xl ${details?.estado === 'INACTIVA' ? 'bg-gray-100 text-gray-400' : 'bg-primary text-white'}`}>
                    <CreditCard size={32} />
                  </div>
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-bold">{card.pan}</h3>
                      {isLoading ? <Loader2 size={16} className="animate-spin text-gray-400" /> : getStatusBadge(details?.estado)}
                    </div>
                    <p className="text-sm text-text-muted">
                      {details?.titular || 'Cargando titular...'} &bull; {details?.tipo || 'Tipo'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  {details?.estado === 'CREADA' && (
                    <button
                      onClick={() => navigate('/tarjetas/enrolar', { state: { id: card.identificador } })}
                      className="p-2 text-primary hover:bg-blue-50 rounded-lg transition-colors"
                      title="Enrolar"
                    >
                      <ShieldCheck size={20} />
                    </button>
                  )}

                  {details?.estado === 'Enrolada' && (
                    <button
                      onClick={() => navigate('/transacciones/nueva', { state: { id: card.identificador, pan: card.pan } })}
                      className="p-2 text-success hover:bg-green-50 rounded-lg transition-colors"
                      title="Pagar"
                    >
                      <PlusCircle size={20} />
                    </button>
                  )}

                  <button
                    onClick={() => setConfirmDelete(card.identificador)}
                    disabled={details?.estado === 'INACTIVA' || deleting === card.identificador}
                    className="p-2 text-danger hover:bg-red-50 rounded-lg transition-colors disabled:opacity-30"
                    title="Inactivar"
                  >
                    {deleting === card.identificador ? <Loader2 size={20} className="animate-spin" /> : <Trash2 size={20} />}
                  </button>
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

      {/* Confirm inactivar */}
      <ConfirmModal
        isOpen={!!confirmDelete}
        title="Inactivar Tarjeta"
        message="¿Está seguro de que desea inactivar esta tarjeta? Esta acción no se puede deshacer."
        confirmLabel="Sí, Inactivar"
        cancelLabel="Cancelar"
        onConfirm={() => confirmDelete && handleDelete(confirmDelete)}
        onCancel={() => setConfirmDelete(null)}
        variant="danger"
      />

      {/* Confirm eliminar del historial */}
      <ConfirmModal
        isOpen={!!confirmRemove}
        title="Eliminar del Historial"
        message="Esta tarjeta no existe en la base de datos. ¿Desea eliminarla del historial local?"
        confirmLabel="Sí, Eliminar"
        cancelLabel="Cancelar"
        onConfirm={() => confirmRemove && handleRemoveFromList(confirmRemove)}
        onCancel={() => setConfirmRemove(null)}
        variant="danger"
      />
    </div>
  );
};

export default CardList;

import React from 'react';
import { CreditCard, ShieldCheck, History, Landmark } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  return (
    <div className="container">
      <header className="mb-12">
        <h1 className="text-4xl mb-2">Bienvenido a su Portal Bancario</h1>
        <p className="text-text-muted text-lg">Administre sus tarjetas y realice transacciones de forma segura.</p>
      </header>

      <div className="grid grid-cols-3 gap-8">
        <div className="card flex flex-col items-start gap-4 hover:border-primary transition-all">
          <div className="p-3 bg-blue-50 text-primary rounded-xl">
            <CreditCard size={32} />
          </div>
          <div>
            <h3 className="text-xl mb-2">Crear Nueva Tarjeta</h3>
            <p className="text-text-muted text-sm mb-6">Registre una nueva tarjeta de crédito o débito en segundos.</p>
          </div>
          <Link to="/tarjetas/nueva" className="btn-primary w-full text-center">
            Comenzar Registro
          </Link>
        </div>

        <div className="card flex flex-col items-start gap-4 hover:border-primary transition-all">
          <div className="p-3 bg-gold-50 text-secondary rounded-xl">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h3 className="text-xl mb-2">Gestionar Tarjetas</h3>
            <p className="text-text-muted text-sm mb-6">Consulte, enrole o elimine sus tarjetas existentes.</p>
          </div>
          <Link to="/tarjetas" className="btn-outline w-full text-center">
            Ver Mis Tarjetas
          </Link>
        </div>

        <div className="card flex flex-col items-start gap-4 hover:border-primary transition-all">
          <div className="p-3 bg-gray-50 text-text-main rounded-xl">
            <History size={32} />
          </div>
          <div>
            <h3 className="text-xl mb-2">Historial y Pagos</h3>
            <p className="text-text-muted text-sm mb-6">Realice pagos y consulte todas sus transacciones recientes.</p>
          </div>
          <Link to="/transacciones" className="btn-outline w-full text-center">
            Ver Actividad
          </Link>
        </div>
      </div>

      <div className="mt-12 bg-primary rounded-2xl flex items-center justify-between shadow-lg" style={{ color: 'white', padding: '2.5rem 3rem' }}>
        <div>
          <h2 className="text-2xl" style={{ color: 'white', marginBottom: '0.5rem' }}>Seguridad Bancaria Avanzada</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: '36rem', lineHeight: '1.6' }}>
            Todas sus transacciones están protegidas por enmascaramiento de datos y hashing de seguridad de grado financiero.
          </p>
        </div>
        <Landmark size={64} style={{ color: 'rgba(255,255,255,0.2)', flexShrink: 0, marginLeft: '2rem' }} />
      </div>
    </div>
  );
};

export default Dashboard;

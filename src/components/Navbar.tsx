import React from 'react';
import { CreditCard, History, LayoutDashboard } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Navbar: React.FC = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Inicio', icon: <LayoutDashboard size={20} /> },
    { path: '/tarjetas', label: 'Tarjetas', icon: <CreditCard size={20} /> },
    { path: '/transacciones', label: 'Transacciones', icon: <History size={20} /> },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 py-4 px-8 sticky top-0 z-50 shadow-sm">
      <div className="max-width mx-auto flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-white p-2 rounded-lg">
            <CreditCard size={24} />
          </div>
          <span className="text-xl font-bold text-primary tracking-tight">BANKING<span className="text-secondary">PRO</span></span>
        </div>
        
        <div className="flex gap-6">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                location.pathname === item.path ? 'text-primary' : 'text-text-muted hover:text-primary'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

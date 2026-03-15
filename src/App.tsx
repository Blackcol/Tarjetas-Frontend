import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CreateCard from './pages/CreateCard';
import EnrollCard from './pages/EnrollCard';
import CardList from './pages/CardList';
import CreateTransaction from './pages/CreateTransaction';
import TransactionHistoryList from './pages/TransactionHistory';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tarjetas" element={<CardList />} />
            <Route path="/tarjetas/nueva" element={<CreateCard />} />
            <Route path="/tarjetas/enrolar" element={<EnrollCard />} />
            <Route path="/transacciones" element={<TransactionHistoryList />} />
            <Route path="/transacciones/nueva" element={<CreateTransaction />} />
          </Routes>
        </main>
        
        {/* Footer info for Senior Interview Context */}
        <footer className="fixed bottom-0 w-full bg-white border-t border-gray-200 py-3 px-8 text-center text-xs text-text-muted flex justify-between items-center">
          <p>© 2026 BankingPro System</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-success"></div> API Online (WebFlux)</span>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

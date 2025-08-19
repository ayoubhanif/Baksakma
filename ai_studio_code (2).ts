import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import GroupDetail from './pages/GroupDetail';
import FinanceTracker from './pages/FinanceTracker';
import Header from './components/Header';
import { BoksakProvider } from './hooks/useBoksak';

const App: React.FC = () => {
  return (
    <BoksakProvider>
      <HashRouter>
        <div className="min-h-screen bg-primary-50 font-sans text-gray-800">
          <Header />
          <main className="p-4 sm:p-6">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/group/:id" element={<GroupDetail />} />
              <Route path="/finance" element={<FinanceTracker />} />
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </BoksakProvider>
  );
};

export default App;
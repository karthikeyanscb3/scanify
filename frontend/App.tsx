
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import ScanPage from './pages/ScanPage';
import HistoryPage from './pages/HistoryPage';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import { checkAndNotifyExpiries } from './services/notifications';
import { getCurrentUser } from './services/auth';

const PrivateRoute = ({ children }: { children?: React.ReactNode }) => {
  const user = getCurrentUser();
  return user ? <>{children}</> : <Navigate to="/" />;
};

const App: React.FC = () => {
  const [user, setUser] = useState(getCurrentUser());

  useEffect(() => {
    if (user) checkAndNotifyExpiries();
    const interval = setInterval(() => {
      if (getCurrentUser()) checkAndNotifyExpiries();
    }, 1000 * 60 * 60);
    return () => clearInterval(interval);
  }, [user]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/scan" element={<PrivateRoute><ScanPage /></PrivateRoute>} />
        <Route path="/history" element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
        <Route path="/product/:barcode" element={<PrivateRoute><ProductDetail /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;

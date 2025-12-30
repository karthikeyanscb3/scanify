
import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import ScanPage from './pages/ScanPage';
import HistoryPage from './pages/HistoryPage';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import { checkAndNotifyExpiries } from './services/notifications';
import { getCurrentUser } from './services/auth';

// Component to protect routes that require authentication
// Fix: Made children optional to resolve TypeScript error in JSX usage within Route elements
const PrivateRoute = ({ children }: { children?: React.ReactNode }) => {
  const user = getCurrentUser();
  return user ? <>{children}</> : <Navigate to="/" />;
};

const App: React.FC = () => {
  const [user, setUser] = useState(getCurrentUser());

  useEffect(() => {
    // Check for expiries whenever the app is opened
    if (user) {
      checkAndNotifyExpiries();
    }
    
    // Optional: Set up an interval to check while the app is open
    const interval = setInterval(() => {
      if (getCurrentUser()) checkAndNotifyExpiries();
    }, 1000 * 60 * 60); // Every hour
    
    return () => clearInterval(interval);
  }, [user]);

  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/" element={<Login />} />

        {/* Private Routes */}
        <Route path="/home" element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        } />
        <Route path="/scan" element={
          <PrivateRoute>
            <ScanPage />
          </PrivateRoute>
        } />
        <Route path="/history" element={
          <PrivateRoute>
            <HistoryPage />
          </PrivateRoute>
        } />
        <Route path="/product/:barcode" element={
          <PrivateRoute>
            <ProductDetail />
          </PrivateRoute>
        } />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
};

export default App;

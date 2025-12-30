
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { ICONS } from '../constants';
import { requestNotificationPermission } from '../services/notifications';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      setShowNotificationPrompt(true);
    }
  }, []);

  const handleEnableNotifications = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      setShowNotificationPrompt(false);
    }
  };

  return (
    <Layout title="ScanMaster Pro">
      <div className="px-6 pt-8 flex flex-col items-center text-center">
        {/* Hero Section */}
        <div className="w-24 h-24 bg-indigo-600 rounded-3xl flex items-center justify-center text-white mb-6 shadow-xl shadow-indigo-200">
          <div className="scale-150">
            {ICONS.Scan}
          </div>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Identify Products Instantly</h2>
        <p className="text-gray-500 mb-8 max-w-xs mx-auto">
          Scan any barcode or QR code to view details, ingredients, and expiration dates.
        </p>

        {/* Notification Prompt */}
        {showNotificationPrompt && (
          <div className="w-full mb-8 bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex flex-col items-center animate-in fade-in slide-in-from-top-4">
            <div className="text-indigo-600 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
            </div>
            <h4 className="text-sm font-bold text-indigo-900">Never miss an expiry!</h4>
            <p className="text-xs text-indigo-600 mb-3">Enable notifications to get alerts for products nearing their expiry date.</p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={handleEnableNotifications}
                className="flex-1 bg-indigo-600 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-sm active:scale-95 transition-all"
              >
                Enable
              </button>
              <button 
                onClick={() => setShowNotificationPrompt(false)}
                className="flex-1 bg-white text-indigo-600 text-xs font-bold py-2 px-4 rounded-xl border border-indigo-100 active:scale-95 transition-all"
              >
                Later
              </button>
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="w-full space-y-4">
          <button 
            onClick={() => navigate('/scan')}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 px-6 rounded-2xl font-bold text-lg shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            {ICONS.Scan}
            Scan Product
          </button>
          
          <button 
            onClick={() => navigate('/history')}
            className="w-full bg-white border-2 border-indigo-50 hover:bg-indigo-50 text-indigo-600 py-4 px-6 rounded-2xl font-bold text-lg transition-all active:scale-95 flex items-center justify-center gap-3"
          >
            {ICONS.History}
            View History
          </button>
        </div>

        {/* Quick Tips */}
        <div className="mt-12 grid grid-cols-2 gap-4 w-full">
          <div className="p-4 bg-emerald-50 rounded-2xl text-left border border-emerald-100">
            <div className="text-emerald-600 mb-1">{ICONS.Success}</div>
            <p className="text-xs font-bold text-emerald-800">Fast & Accurate</p>
            <p className="text-[10px] text-emerald-600">Instant recognition technology.</p>
          </div>
          <div className="p-4 bg-blue-50 rounded-2xl text-left border border-blue-100">
            <div className="text-blue-600 mb-1">{ICONS.Info}</div>
            <p className="text-xs font-bold text-blue-800">Food Safety</p>
            <p className="text-[10px] text-blue-600">Track expiry and ingredients.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;

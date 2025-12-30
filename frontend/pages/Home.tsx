
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { ICONS } from '../constants';
import { Bell } from 'lucide-react';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const [showPrompt, setShowPrompt] = useState(true);

  return (
    <Layout title="ScanMaster Pro">
      <div className="px-6 pt-10 flex flex-col items-center text-center">
        {/* Hero Section */}
        <div className="w-24 h-24 bg-[#5B50FF] rounded-[2.5rem] flex items-center justify-center text-white mb-8 shadow-[0_20px_40px_-10px_rgba(91,80,255,0.4)]">
          <div className="scale-[1.5]">{ICONS.Scan}</div>
        </div>
        
        <h2 className="text-[1.75rem] font-black text-gray-900 mb-3 leading-tight">Identify Products Instantly</h2>
        <p className="text-gray-400 font-medium mb-10 max-w-[280px] mx-auto leading-relaxed text-[0.95rem]">
          Scan any barcode or QR code to view details, ingredients, and expiration dates.
        </p>

        {/* Notification Prompt Card */}
        {showPrompt && (
          <div className="w-full bg-[#F0F4FF] border border-[#E0E7FF] rounded-[2rem] p-6 mb-8 flex flex-col items-center animate-in fade-in slide-in-from-top-4">
            <div className="text-[#5B50FF] mb-3">
              <Bell size={32} />
            </div>
            <h4 className="text-[1rem] font-black text-indigo-950 mb-1">Never miss an expiry!</h4>
            <p className="text-xs text-indigo-500 font-medium mb-6 max-w-[200px] leading-relaxed">
              Enable notifications to get alerts for products nearing their expiry date.
            </p>
            <div className="flex gap-3 w-full">
              <button 
                onClick={() => setShowPrompt(false)}
                className="flex-1 bg-[#5B50FF] text-white text-sm font-bold py-3.5 rounded-2xl shadow-lg shadow-indigo-100 active:scale-95 transition-all"
              >
                Enable
              </button>
              <button 
                onClick={() => setShowPrompt(false)}
                className="flex-1 bg-white text-[#5B50FF] text-sm font-bold py-3.5 rounded-2xl border border-indigo-50 active:scale-95 transition-all"
              >
                Later
              </button>
            </div>
          </div>
        )}

        {/* Main Scan Button */}
        <div className="w-full pb-8">
          <button 
            onClick={() => navigate('/scan')}
            className="w-full bg-[#5B50FF] text-white py-5 px-6 rounded-2xl font-bold text-lg shadow-[0_12px_24px_-6px_rgba(91,80,255,0.3)] active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            {ICONS.Scan}
            Scan Product
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Home;

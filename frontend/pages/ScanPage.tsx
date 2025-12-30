
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Scanner from '../components/Scanner';
import { scanProduct } from '../services/api';
import { ICONS } from '../constants';

const ScanPage: React.FC = () => {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastBarcode, setLastBarcode] = useState<string | null>(null);

  const handleScan = async (barcode: string) => {
    setLastBarcode(barcode);
    try {
      setIsScanning(false);
      await scanProduct(barcode);
      navigate(`/product/${barcode}`);
    } catch (err) {
      setError("Product not found in our database.");
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsScanning(true);
  };

  const handleRegisterManually = () => {
    if (lastBarcode) {
      navigate(`/product/${lastBarcode}?mode=create`);
    }
  };

  return (
    <Layout title="Scanner" showBack>
      <div className="pt-8 flex flex-col items-center">
        {isScanning && !error && (
          <Scanner onScan={handleScan} onError={(msg) => setError(msg)} />
        )}

        {error && (
          <div className="px-8 pt-20 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300 w-full">
            {/* Error Icon */}
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center text-red-500 mb-8 shadow-sm">
              <div className="scale-[1.8]">{ICONS.Error}</div>
            </div>

            {/* Error Message */}
            <h3 className="text-[1.75rem] font-black text-gray-900 mb-3 tracking-tight">Scan Failed</h3>
            <p className="text-gray-400 font-medium mb-12 max-w-[240px] leading-relaxed">
              {error}
            </p>
            
            {/* Action Buttons */}
            <div className="w-full max-w-xs space-y-4">
              <button 
                onClick={handleRetry} 
                className="w-full bg-[#5B50FF] text-white py-5 px-6 rounded-2xl font-black text-lg shadow-[0_12px_24px_-6px_rgba(91,80,255,0.3)] active:scale-95 transition-all"
              >
                Try Again
              </button>

              <button 
                onClick={handleRegisterManually}
                className="w-full bg-indigo-50 text-[#5B50FF] py-4.5 rounded-2xl font-bold text-sm active:scale-95 transition-all border border-indigo-100"
              >
                Register Product
              </button>
              
              <button 
                onClick={() => navigate('/home')}
                className="w-full bg-white text-gray-400 py-3 px-6 rounded-2xl font-bold text-xs transition-all active:scale-95"
              >
                Back Home
              </button>
            </div>
          </div>
        )}

        {!isScanning && !error && (
          <div className="px-8 pt-32 flex flex-col items-center text-center">
            <div className="relative">
              <div className="w-16 h-16 rounded-3xl border-4 border-indigo-100 border-t-[#5B50FF] animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center text-[#5B50FF] opacity-30">
                {ICONS.Scan}
              </div>
            </div>
            <h3 className="text-xl font-black text-gray-900 mt-8 mb-2 tracking-tight">Processing...</h3>
            <p className="text-gray-400 font-medium">Fetching product information</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ScanPage;

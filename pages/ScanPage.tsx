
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

  const handleScan = async (barcode: string) => {
    try {
      setIsScanning(false);
      const product = await scanProduct(barcode);
      // Navigate to details page on success
      navigate(`/product/${barcode}`);
    } catch (err) {
      setError("Product not found in our database. Please try another one.");
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsScanning(true);
  };

  return (
    <Layout title="Scanner" showBack>
      <div className="pt-8 flex flex-col items-center">
        {isScanning && !error && (
          <Scanner 
            onScan={handleScan}
            onError={(msg) => setError(msg)}
          />
        )}

        {error && (
          <div className="px-8 pt-20 flex flex-col items-center text-center">
            <div className="mb-6 animate-bounce">
              {ICONS.Error}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Scan Failed</h3>
            <p className="text-gray-500 mb-8">{error}</p>
            
            <button 
              onClick={handleRetry}
              className="w-full max-w-xs bg-indigo-600 text-white py-4 px-6 rounded-2xl font-bold shadow-lg shadow-indigo-100 active:scale-95 transition-all"
            >
              Try Again
            </button>
            <button 
              onClick={() => navigate('/')}
              className="mt-4 text-indigo-600 font-semibold"
            >
              Back Home
            </button>
          </div>
        )}

        {!isScanning && !error && (
          <div className="px-8 pt-20 flex flex-col items-center text-center">
            <div className="mb-6">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Processing...</h3>
            <p className="text-gray-500">Retrieving product information from database.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ScanPage;

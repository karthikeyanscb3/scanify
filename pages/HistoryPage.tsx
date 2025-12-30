
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { fetchHistory } from '../services/api';
import { ScanHistory, HistoryView } from '../types';
import { ICONS } from '../constants';
import { format, differenceInDays, parseISO } from 'date-fns';

const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [history, setHistory] = useState<ScanHistory[]>([]);
  const [view, setView] = useState<HistoryView>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchHistory(view).then(data => {
      setHistory(data);
      setLoading(false);
    });
  }, [view]);

  const isNearingExpiry = (item: ScanHistory) => {
    if (!item.product) return false;
    const expiry = parseISO(item.product.expiryDate);
    const daysLeft = differenceInDays(expiry, new Date());
    return daysLeft >= 0 && daysLeft <= 30;
  };

  const isExpired = (item: ScanHistory) => {
    if (!item.product) return false;
    const expiry = parseISO(item.product.expiryDate);
    const daysLeft = differenceInDays(expiry, new Date());
    return daysLeft < 0;
  };

  return (
    <Layout title="Your History">
      <div className="px-6 pt-4">
        {/* View Tabs */}
        <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-8">
          {(['daily', 'weekly', 'monthly'] as HistoryView[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`flex-1 py-2.5 px-2 rounded-xl text-xs font-bold transition-all ${
                view === v 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="py-20 flex flex-col items-center text-center opacity-40">
            <div className="mb-4">{ICONS.History}</div>
            <p className="font-bold">No scans found for this period</p>
            <p className="text-sm">Start scanning to build your history!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => {
              const nearing = isNearingExpiry(item);
              const expired = isExpired(item);
              
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(`/product/${item.barcode}`)}
                  className={`w-full text-left bg-white p-5 rounded-2xl border shadow-sm hover:shadow-md transition-shadow group flex items-center justify-between ${nearing ? 'border-orange-200' : expired ? 'border-red-200' : 'border-gray-100'}`}
                >
                  <div className="flex gap-4 items-center overflow-hidden">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 relative ${item.product?.category === 'Food' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                      {ICONS.Package}
                      {(nearing || expired) && (
                        <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${nearing ? 'bg-orange-500' : 'bg-red-500'}`}></div>
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-gray-900 truncate">
                        {item.product?.name || `Unknown (${item.barcode})`}
                      </h4>
                      <div className="flex flex-col mt-0.5">
                        <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                          {ICONS.Calendar}
                          {format(parseISO(item.scannedAt), 'MMM d, h:mm a')}
                        </span>
                        {nearing && (
                          <span className="text-[10px] font-bold text-orange-600">Expiring Soon</span>
                        )}
                        {expired && (
                          <span className="text-[10px] font-bold text-red-600">Expired</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-gray-300 group-hover:text-indigo-400 transition-colors pl-4">
                    {ICONS.ArrowRight}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HistoryPage;

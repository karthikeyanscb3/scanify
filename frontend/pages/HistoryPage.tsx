
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { fetchHistory } from '../services/api';
import { ScanHistory, HistoryView } from '../types';
import { ICONS } from '../constants';
import { 
  format, 
  parseISO, 
  startOfDay, 
  eachDayOfInterval, 
  subDays, 
  isSameDay, 
  startOfWeek, 
  endOfWeek, 
  eachWeekOfInterval, 
  subMonths,
  getHours,
  startOfHour
} from 'date-fns';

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

  // Logic to calculate graph data based on current view
  const graphData = useMemo(() => {
    const now = new Date();
    
    if (view === 'daily') {
      // Group by 4-hour intervals for a clean daily view (0-4, 4-8, 8-12, etc.)
      const buckets = [
        { label: '00-04', count: 0 },
        { label: '04-08', count: 0 },
        { label: '08-12', count: 0 },
        { label: '12-16', count: 0 },
        { label: '16-20', count: 0 },
        { label: '20-24', count: 0 },
      ];
      
      history.forEach(item => {
        const hour = getHours(parseISO(item.scannedAt));
        const index = Math.floor(hour / 4);
        if (buckets[index]) buckets[index].count++;
      });
      return buckets;
    } 
    
    if (view === 'weekly') {
      // Group by last 7 days
      const last7Days = eachDayOfInterval({
        start: subDays(now, 6),
        end: now
      });
      
      return last7Days.map(day => {
        const count = history.filter(item => isSameDay(parseISO(item.scannedAt), day)).length;
        return {
          label: format(day, 'EEE'),
          count
        };
      });
    }

    if (view === 'monthly') {
      // Group by last 4 weeks
      const last4Weeks = eachWeekOfInterval({
        start: subMonths(now, 1),
        end: now
      });

      return last4Weeks.map((week, idx) => {
        const weekStart = startOfWeek(week);
        const weekEnd = endOfWeek(week);
        const count = history.filter(item => {
          const d = parseISO(item.scannedAt);
          return d >= weekStart && d <= weekEnd;
        }).length;
        return {
          label: `W${idx + 1}`,
          count
        };
      }).slice(-4); // Ensure we only show 4 weeks
    }

    return [];
  }, [history, view]);

  const maxCount = Math.max(...graphData.map(d => d.count), 1);

  return (
    <Layout title="Your History">
      <div className="px-6 pt-4 pb-10">
        {/* View Switcher */}
        <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-6">
          {(['daily', 'weekly', 'monthly'] as HistoryView[]).map((v) => (
            <button 
              key={v} 
              onClick={() => setView(v)} 
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all ${view === v ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400'}`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>

        {/* Activity Graph Card */}
        <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 mb-8 animate-in fade-in slide-in-from-top-4">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">Scan Activity</h3>
              <p className="text-2xl font-black text-gray-900">
                {history.length} <span className="text-sm font-bold text-gray-400">Total</span>
              </p>
            </div>
          </div>

          {/* Bar Chart */}
          <div className="flex items-end justify-between h-32 gap-2 px-1">
            {graphData.map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full relative flex items-end justify-center h-full">
                  <div 
                    className="w-full max-w-[24px] bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-t-lg transition-all duration-700 ease-out origin-bottom"
                    style={{ 
                      height: loading ? '0%' : `${(data.count / maxCount) * 100}%`,
                      minHeight: data.count > 0 ? '4px' : '0px'
                    }}
                  >
                    {data.count > 0 && (
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[8px] font-black py-0.5 px-1.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {data.count}
                      </div>
                    )}
                  </div>
                </div>
                <span className="text-[9px] font-black text-gray-400 uppercase">{data.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* History List */}
        <div className="space-y-4">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-2 mb-4">Detailed Log</h3>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="py-20 text-center opacity-40">
              <div className="flex justify-center mb-4 text-gray-300">{ICONS.History}</div>
              <p className="font-bold">No data for this period</p>
            </div>
          ) : (
            history.map((item) => (
              <button 
                key={item.id} 
                onClick={() => navigate(`/product/${item.barcode}`)} 
                className="w-full text-left bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all active:scale-[0.98] flex items-center justify-between"
              >
                <div className="flex gap-4 items-center overflow-hidden">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${item.product?.category === 'Food' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'}`}>
                    {ICONS.Package}
                  </div>
                  <div className="overflow-hidden">
                    <h4 className="font-bold text-gray-900 truncate">{item.product?.name || `Unknown (${item.barcode})`}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                      {format(parseISO(item.scannedAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                </div>
                <div className="text-gray-300 ml-4">{ICONS.ArrowRight}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
};

export default HistoryPage;


import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ICONS } from '../constants';
import { getCurrentUser, logoutUser } from '../services/auth';
import { LogOut, User as UserIcon, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, title, showBack }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [showMenu, setShowMenu] = useState(false);

  const isHome = location.pathname === '/home';
  const isHistory = location.pathname === '/history';

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-gray-50 shadow-xl overflow-hidden relative">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button 
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
            >
              {ICONS.Back}
            </button>
          )}
          <h1 className="text-xl font-black tracking-tight text-indigo-600">
            {title || "ScanMaster"}
          </h1>
        </div>
        
        <button 
          onClick={() => setShowMenu(true)}
          className="w-10 h-10 rounded-2xl overflow-hidden border-2 border-indigo-50 flex items-center justify-center bg-indigo-50 transition-all active:scale-90"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <UserIcon size={18} className="text-indigo-600" />
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24">
        {children}
      </main>

      {/* Profile Menu Overlay */}
      {showMenu && (
        <div className="fixed inset-0 z-[100] animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowMenu(false)}></div>
          <div className="absolute right-4 top-4 w-64 bg-white rounded-[2rem] shadow-2xl p-6 animate-in slide-in-from-top-4 duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-indigo-100">
                  <img src={user?.avatar} alt="" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 leading-tight">{user?.name}</h4>
                  <p className="text-[10px] font-medium text-gray-400 truncate w-32">
                    {user?.email || user?.phone}
                  </p>
                </div>
              </div>
              <button onClick={() => setShowMenu(false)} className="p-2 bg-gray-50 rounded-xl text-gray-400 hover:text-gray-900">
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2">
              <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-700 transition-colors">
                <UserIcon size={18} className="text-gray-400" />
                Account Settings
              </button>
              <div className="h-px bg-gray-100 my-2"></div>
              <button 
                onClick={logoutUser}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-red-50 hover:bg-red-100 text-sm font-bold text-red-600 transition-colors"
              >
                <LogOut size={18} />
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-gray-100 px-8 py-4 flex justify-around items-center z-50">
        <button 
          onClick={() => navigate('/home')}
          className={`flex flex-col items-center gap-1 transition-colors ${location.pathname === '/home' ? 'text-indigo-600' : 'text-gray-400'}`}
        >
          <div className={`p-2 rounded-xl ${location.pathname === '/home' ? 'bg-indigo-50' : ''}`}>
            {ICONS.Scan}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">Home</span>
        </button>
        <button 
          onClick={() => navigate('/history')}
          className={`flex flex-col items-center gap-1 transition-colors ${isHistory ? 'text-indigo-600' : 'text-gray-400'}`}
        >
          <div className={`p-2 rounded-xl ${isHistory ? 'bg-indigo-50' : ''}`}>
            {ICONS.History}
          </div>
          <span className="text-[10px] font-black uppercase tracking-widest">History</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;

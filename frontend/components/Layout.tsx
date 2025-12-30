
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ICONS } from '../constants';
import { getCurrentUser, logoutUser } from '../services/auth';
import { LogOut, User as UserIcon, X, Settings } from 'lucide-react';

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

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-white shadow-2xl relative border-x border-gray-100 overflow-hidden">
      {/* Dynamic Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-50 px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {showBack && (
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              {ICONS.Back}
            </button>
          )}
          <h1 className="text-[1.35rem] font-black text-[#5B50FF] tracking-tight">{title || "ScanMaster"}</h1>
        </div>
        
        {/* User Avatar - Triggers Menu */}
        <button 
          onClick={() => setShowMenu(true)}
          className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-md active:scale-90 transition-transform"
        >
          {user?.avatar ? (
            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-indigo-50 flex items-center justify-center text-indigo-400">
              <UserIcon size={20} />
            </div>
          )}
        </button>
      </header>

      {/* Profile Menu Popover Overlay */}
      {showMenu && (
        <div className="fixed inset-0 z-[100] flex justify-center">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={() => setShowMenu(false)}></div>
          <div className="relative w-full max-w-md pointer-events-none">
            <div className="absolute right-4 top-4 w-72 bg-white rounded-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] p-6 pointer-events-auto animate-in slide-in-from-top-4 zoom-in-95 duration-200">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                    <img src={user?.avatar} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="font-black text-gray-900 text-sm leading-tight">{user?.name}</h4>
                    <p className="text-[11px] font-medium text-gray-400">{user?.email || "alex.j@gmail.com"}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowMenu(false)} 
                  className="p-1.5 bg-gray-50 rounded-full text-gray-400 hover:text-gray-900 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="space-y-1.5">
                <button className="w-full flex items-center gap-3 p-3.5 rounded-2xl hover:bg-gray-50 text-gray-500 font-bold text-sm transition-colors text-left group">
                  <UserIcon size={18} className="group-hover:text-indigo-600" />
                  Account Settings
                </button>
                <div className="h-px bg-gray-50 my-2 mx-2"></div>
                <button 
                  onClick={logoutUser}
                  className="w-full flex items-center gap-3 p-3.5 rounded-2xl bg-red-50 hover:bg-red-100 text-red-500 font-bold text-sm transition-colors"
                >
                  <LogOut size={18} />
                  Log Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-28">
        {children}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-xl border-t border-gray-50 px-12 py-5 flex justify-around items-center z-50">
        <button 
          onClick={() => navigate('/home')} 
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/home' ? 'text-[#5B50FF]' : 'text-gray-300'}`}
        >
          <div className="scale-110">{ICONS.Scan}</div>
          <span className="text-[10px] font-black tracking-[0.1em] uppercase">Home</span>
        </button>
        <button 
          onClick={() => navigate('/history')} 
          className={`flex flex-col items-center gap-1.5 transition-all ${location.pathname === '/history' ? 'text-[#5B50FF]' : 'text-gray-300'}`}
        >
          <div className="scale-110">{ICONS.History}</div>
          <span className="text-[10px] font-black tracking-[0.1em] uppercase">History</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;

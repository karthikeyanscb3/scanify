
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithGoogle, loginWithPhone, getCurrentUser } from '../services/auth';
import { ICONS } from '../constants';
import { Loader2, Phone, ShieldCheck, ArrowLeft } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'selection' | 'phone' | 'otp'>('selection');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (getCurrentUser()) navigate('/home');
  }, [navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/home');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phoneNumber.length < 8) return;
    setLoading(true);
    // Simulate sending OTP
    await new Promise(r => setTimeout(r, 1000));
    setView('otp');
    setLoading(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) return;
    setLoading(true);
    try {
      // Mock verification: '1234' is the successful code
      if (otp === '1234') {
        await loginWithPhone(phoneNumber);
        navigate('/home');
      } else {
        alert("Invalid OTP code. Try '1234'");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-8 pt-24 pb-12 max-w-md mx-auto relative overflow-hidden">
      {/* Soft Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-72 h-72 bg-indigo-50/50 rounded-full blur-3xl" />
      
      <div className="relative z-10 w-full flex flex-col items-center">
        {/* App Icon (Hidden when in phone forms to focus on input) */}
        {view === 'selection' && (
          <div className="w-20 h-20 bg-[#5B50FF] rounded-[2.5rem] flex items-center justify-center text-white mb-10 shadow-[0_20px_40px_-10px_rgba(91,80,255,0.4)] animate-in zoom-in duration-300">
            <div className="scale-[1.3]">{ICONS.Scan}</div>
          </div>
        )}

        {/* Branding (Selection View) */}
        {view === 'selection' && (
          <>
            <h1 className="text-[2.6rem] font-black text-gray-900 mb-2 tracking-tight">ScanMaster</h1>
            <p className="text-gray-400 font-medium mb-16 text-center leading-relaxed max-w-[280px]">
              Securely manage your product scans and health data.
            </p>

            {/* Action Buttons */}
            <div className="w-full space-y-4">
              <button 
                onClick={handleGoogleLogin} 
                disabled={loading} 
                className="w-full flex items-center justify-center gap-3 bg-white border border-gray-100 py-4.5 rounded-2xl font-bold text-gray-700 shadow-sm hover:bg-gray-50 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                ) : (
                  <>
                    <img src="https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png" className="w-5 h-5" alt="G" />
                    Continue with Google
                  </>
                )}
              </button>

              <button 
                onClick={() => setView('phone')} 
                className="w-full flex items-center justify-center gap-3 bg-[#5B50FF] py-4.5 rounded-2xl font-bold text-white shadow-[0_12px_24px_-6px_rgba(91,80,255,0.3)] hover:bg-[#4A41E6] active:scale-[0.98] transition-all"
              >
                <Phone size={20} />
                Continue with Phone
              </button>
            </div>
          </>
        )}

        {/* Phone Entry View */}
        {view === 'phone' && (
          <div className="w-full animate-in slide-in-from-right-8 duration-300">
            <button 
              onClick={() => setView('selection')}
              className="mb-8 flex items-center gap-2 text-gray-400 font-bold text-sm hover:text-gray-600 transition-colors"
            >
              <ArrowLeft size={18} />
              Back
            </button>
            <h2 className="text-3xl font-black text-gray-900 mb-2">Enter Phone</h2>
            <p className="text-gray-400 font-medium mb-8">We'll send a code to verify your account.</p>
            
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div className="relative">
                <input 
                  type="tel" 
                  autoFocus
                  placeholder="+1 234 567 890" 
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full p-5 bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-bold text-lg transition-all"
                />
              </div>
              <button 
                type="submit"
                disabled={loading || phoneNumber.length < 8}
                className="w-full bg-[#5B50FF] py-4.5 rounded-2xl font-bold text-white shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Code'}
              </button>
            </form>
          </div>
        )}

        {/* OTP Entry View */}
        {view === 'otp' && (
          <div className="w-full animate-in slide-in-from-right-8 duration-300">
            <button 
              onClick={() => setView('phone')}
              className="mb-8 flex items-center gap-2 text-gray-400 font-bold text-sm"
            >
              <ArrowLeft size={18} />
              Change Number
            </button>
            <h2 className="text-3xl font-black text-gray-900 mb-2">Verification</h2>
            <p className="text-gray-400 font-medium mb-8">Enter the 4-digit code sent to {phoneNumber}</p>
            
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div className="flex justify-center">
                <input 
                  type="number" 
                  autoFocus
                  placeholder="0000" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={4}
                  className="w-full p-5 bg-gray-50 border-2 border-transparent focus:border-indigo-500 rounded-2xl outline-none font-black text-3xl text-center tracking-[1em] transition-all"
                />
              </div>
              <p className="text-center text-[11px] text-gray-400 font-bold">
                Hint: Enter <span className="text-indigo-600">1234</span>
              </p>
              <button 
                type="submit"
                disabled={loading || otp.length < 4}
                className="w-full bg-[#5B50FF] py-4.5 rounded-2xl font-bold text-white shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 transition-all"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Code'}
              </button>
            </form>
          </div>
        )}

        {/* Trust & Privacy Section */}
        {view === 'selection' && (
          <div className="w-full mt-12 flex flex-col items-center">
            <div className="w-full flex items-center gap-4 mb-10">
              <div className="flex-1 h-px bg-gray-50"></div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Trust & Privacy</span>
              <div className="flex-1 h-px bg-gray-50"></div>
            </div>

            <div className="w-full bg-[#EBFFF5] py-4 px-6 rounded-2xl border border-[#D1FADF] flex items-center justify-center gap-2.5 text-[#00A86B] font-bold text-sm">
              <ShieldCheck size={18} />
              End-to-end Encrypted Data
            </div>
          </div>
        )}
      </div>

      {/* Footer Links */}
      <div className="mt-auto text-center">
        <p className="text-[11px] text-gray-400 font-semibold leading-relaxed">
          By continuing, you agree to our <br />
          <span className="text-indigo-600 cursor-pointer">Terms of Service</span> and <span className="text-indigo-600 cursor-pointer">Privacy Policy</span>
        </p>
      </div>
    </div>
  );
};

export default Login;

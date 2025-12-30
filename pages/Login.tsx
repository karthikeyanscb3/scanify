
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginWithGoogle, loginWithPhone, getCurrentUser } from '../services/auth';
import { ICONS } from '../constants';
import { Loader2, Mail, Phone, ArrowRight, ShieldCheck } from 'lucide-react';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState<'selection' | 'phone'>('selection');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');

  useEffect(() => {
    if (getCurrentUser()) {
      navigate('/home');
    }
  }, [navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      navigate('/home');
    } catch (err) {
      alert("Failed to login with Google");
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setLoading(true);
      // Simulate sending OTP
      await new Promise(r => setTimeout(r, 1000));
      setOtpSent(true);
      setLoading(false);
    } else {
      if (otp === '1234') { // Mock verification
        setLoading(true);
        await loginWithPhone(phoneNumber);
        navigate('/home');
      } else {
        alert("Invalid OTP (Hint: 1234)");
      }
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center px-8 pt-20 pb-10 max-w-md mx-auto relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute top-1/2 -right-32 w-80 h-80 bg-emerald-50 rounded-full blur-3xl opacity-30"></div>

      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Brand Header */}
        <div className="w-20 h-20 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-white mb-8 shadow-2xl shadow-indigo-200 animate-bounce-slow">
          <div className="scale-125">
            {ICONS.Scan}
          </div>
        </div>
        
        <h1 className="text-4xl font-black text-gray-900 mb-2 tracking-tight">ScanMaster</h1>
        <p className="text-gray-400 font-medium mb-12 text-center max-w-[240px]">
          Securely manage your product scans and health data.
        </p>

        {method === 'selection' ? (
          <div className="w-full space-y-4 animate-in fade-in slide-in-from-bottom-6">
            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full flex items-center justify-center gap-4 bg-white border-2 border-gray-100 p-4 rounded-2xl font-bold text-gray-700 hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-50"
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
              onClick={() => setMethod('phone')}
              className="w-full flex items-center justify-center gap-4 bg-indigo-600 p-4 rounded-2xl font-bold text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
            >
              <Phone size={20} />
              Continue with Phone
            </button>
            
            <div className="flex items-center gap-4 py-6">
              <div className="flex-1 h-px bg-gray-100"></div>
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Trust & Privacy</span>
              <div className="flex-1 h-px bg-gray-100"></div>
            </div>
            
            <div className="flex items-center justify-center gap-2 text-emerald-600 text-xs font-bold bg-emerald-50 py-3 rounded-xl border border-emerald-100">
              <ShieldCheck size={16} />
              End-to-end Encrypted Data
            </div>
          </div>
        ) : (
          <form onSubmit={handlePhoneSubmit} className="w-full space-y-4 animate-in zoom-in-95">
            <button 
              type="button"
              onClick={() => { setMethod('selection'); setOtpSent(false); }}
              className="flex items-center gap-2 text-indigo-600 font-bold text-sm mb-4"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Back
            </button>
            
            {!otpSent ? (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400 uppercase ml-2">Phone Number</label>
                  <input 
                    type="tel"
                    required
                    placeholder="+1 234 567 890"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-lg"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={loading || phoneNumber.length < 8}
                  className="w-full bg-indigo-600 p-4 rounded-2xl font-bold text-white shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send OTP'}
                </button>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-black text-gray-400 uppercase ml-2">Verification Code</label>
                  <input 
                    type="number"
                    required
                    placeholder="Enter 4-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full p-4 bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-center text-2xl tracking-[1em]"
                    maxLength={4}
                  />
                </div>
                <p className="text-center text-xs text-gray-400">Enter <span className="font-bold text-indigo-600">1234</span> to continue</p>
                <button 
                  type="submit"
                  disabled={loading || otp.length !== 4}
                  className="w-full bg-indigo-600 p-4 rounded-2xl font-bold text-white shadow-xl shadow-indigo-100 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Continue'}
                </button>
              </>
            )}
          </form>
        )}
      </div>

      <footer className="mt-auto pt-10 text-center">
        <p className="text-[10px] text-gray-400 font-medium">
          By continuing, you agree to our <br />
          <span className="text-indigo-600 font-bold">Terms of Service</span> and <span className="text-indigo-600 font-bold">Privacy Policy</span>
        </p>
      </footer>

      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default Login;

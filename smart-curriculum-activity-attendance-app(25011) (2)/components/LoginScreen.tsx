import React, { useState } from 'react';
import FaceScan from './FaceScan';
import { User } from '../types';

interface LoginScreenProps {
  onLogin: (email: string, pass: string, faceVerified?: boolean) => void;
  onSwitchToSignup: () => void;
  onProviderLogin: (identifier: string, type: 'email' | 'mobile') => void;
  onResetCredentials: (oldEmail: string, newEmail: string, newPassword: string, newFaceUrl?: string) => boolean;
  error: string | null;
  onClearError: () => void;
  users: User[];
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSwitchToSignup, error, onClearError, users }) => {
  const [email, setEmail] = useState('tirtheshgutte7841@gmail.com');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loginStep, setLoginStep] = useState<'credentials' | 'face-verify'>('credentials');
  const [verifiedUser, setVerifiedUser] = useState<User | null>(null);

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClearError();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      onLogin(email, password); 
      return;
    }
    if (user.enableScanOnLogin) {
        setVerifiedUser(user);
        setLoginStep('face-verify');
    } else {
        onLogin(email, password, true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#0b1120]">
      {loginStep === 'face-verify' && verifiedUser && (
        <FaceScan 
            mode="login"
            registeredPhotoUrl={verifiedUser.registeredPhotoUrl}
            title="BIOMETRIC LOGIN" 
            onClose={() => setLoginStep('credentials')} 
            onSuccess={() => onLogin(email, password, true)}
        />
      )}

      <div className="w-full max-w-[440px] bg-[#111827] rounded-[2.5rem] p-12 border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-[#5355f3] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <span className="text-3xl text-white">📖</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight uppercase mb-1">SMART CURRICULUM</h1>
            <p className="text-gray-500 text-sm font-medium tracking-wide">Secure Institutional Portal</p>
          </div>

          <form className="space-y-8" onSubmit={handleCredentialsSubmit}>
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest block mb-2">EMAIL ADDRESS</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-6 py-4 input-pale rounded-2xl text-slate-900 outline-none font-bold shadow-inner"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">PASSWORD</label>
                <button type="button" className="text-[10px] font-black text-[#5355f3] uppercase tracking-widest hover:underline">FORGOT ACCESS?</button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-6 py-4 input-pale rounded-2xl text-slate-900 outline-none font-bold shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-bold uppercase tracking-widest"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl text-red-400 text-[10px] font-black uppercase text-center">
                {error}
              </div>
            )}

            <button 
              type="submit" 
              className="w-full py-5 btn-primary text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all text-sm"
            >
              AUTHORIZE ACCESS
            </button>
          </form>

          <div className="mt-12 text-center">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">
              New student or faculty? <button onClick={onSwitchToSignup} className="text-[#5355f3] font-black hover:underline ml-1">CREATE ACCOUNT</button>
            </p>
          </div>
      </div>
    </div>
  );
};

export default LoginScreen;
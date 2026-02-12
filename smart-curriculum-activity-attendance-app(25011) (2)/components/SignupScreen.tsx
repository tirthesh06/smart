import React, { useState } from 'react';
import { UserRole } from '../types';
import FaceScan from './FaceScan';

interface SignupScreenProps {
  onSignup: (details: { 
    name: string, 
    email: string, 
    role: UserRole, 
    password: string, 
    registeredPhotoUrl: string,
    childEmail?: string 
  }) => void;
  onSwitchToLogin: () => void;
  onSocialLogin: (role: UserRole) => void;
  error: string | null;
}

const SignupScreen: React.FC<SignupScreenProps> = ({ onSignup, onSwitchToLogin, error }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.Student);
  const [password, setPassword] = useState('');
  const [childEmail, setChildEmail] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<'details' | 'face-scan'>('details');

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || password.length < 6) return;
    setStep('face-scan');
  };

  const handleFaceScanSuccess = (imageDataUrl: string) => {
    onSignup({ 
      name, 
      email, 
      role, 
      password, 
      registeredPhotoUrl: imageDataUrl,
      ...(role === UserRole.Parent ? { childEmail } : {})
    });
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-[#0b1120]">
      {step === 'face-scan' && (
        <FaceScan 
            mode="signup"
            onSuccess={handleFaceScanSuccess} 
            onClose={() => setStep('details')} 
        />
      )}

      <div className="w-full max-w-[480px] bg-[#111827] rounded-[3rem] p-12 shadow-2xl border border-white/5 relative">
            <div className="text-center mb-10">
              <div className="flex items-center justify-center gap-3 mb-8">
                <div className="w-14 h-14 bg-[#5355f3] rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-3xl">📖</span>
                </div>
                <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Smart Curriculum</h1>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Create your account</h2>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">
                Already have an account? <button onClick={onSwitchToLogin} className="text-[#5355f3] hover:underline ml-1">Log in</button>
              </p>
            </div>

            <form className="space-y-6" onSubmit={handleInitialSubmit}>
              <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name"
                  required
                  className="w-full px-6 py-4 input-pale border-none rounded-2xl text-slate-900 outline-none font-bold"
              />

              <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  required
                  className="w-full px-6 py-4 input-pale border-none rounded-2xl text-slate-900 outline-none font-bold"
              />

              <div className="relative">
                  <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full px-6 py-4 input-pale border-none rounded-2xl text-slate-900 outline-none font-bold"
                  />
                  <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-500 font-bold uppercase text-[10px] tracking-widest"
                  >
                  {showPassword ? "Hide" : "Show"}
                  </button>
              </div>

              <div className="relative">
                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-6 py-4 bg-[#1e293b] border border-white/10 rounded-2xl text-white font-black appearance-none outline-none cursor-pointer uppercase tracking-widest text-xs"
                >
                    <option value={UserRole.Student}>STUDENT</option>
                    <option value={UserRole.Teacher}>TEACHER</option>
                    <option value={UserRole.Parent}>PARENT</option>
                </select>
                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">▼</div>
              </div>

              {role === UserRole.Parent && (
                  <input
                      type="email"
                      value={childEmail}
                      onChange={(e) => setChildEmail(e.target.value)}
                      placeholder="Your Child's Email Address"
                      required
                      className="w-full px-6 py-4 input-pale border-none rounded-2xl text-slate-900 outline-none font-bold"
                  />
              )}

              {error && <p className="text-[10px] text-rose-500 text-center font-black uppercase tracking-widest">{error}</p>}

              <button 
                type="submit" 
                className="w-full py-5 btn-primary text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl active:scale-[0.98] transition-all text-sm mt-4"
              >
                CREATE ACCOUNT & SCAN FACE
              </button>
            </form>
      </div>
    </div>
  );
};

export default SignupScreen;
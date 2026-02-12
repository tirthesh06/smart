import React, { useState } from 'react';
import { User, Student, UserRole } from '../types';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import FileManager from './FileManager';

interface FounderHubProps {
  onClose: () => void;
  users: User[];
  students: Student[];
  onUploadSuccess?: (fileName: string) => void;
}

const PasswordCell: React.FC<{ password?: string }> = ({ password }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClick = () => {
    if (!password) return;
    setIsVisible(true);
    navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setIsVisible(false);
    }, 2000);
  };

  return (
    <div className="relative group cursor-pointer" onClick={handleClick} title="Reveal & Copy Credentials">
      <p className={`text-[10px] font-mono tracking-widest transition-all duration-300 ${isVisible ? 'text-indigo-400 font-bold' : 'text-gray-500 opacity-40'}`}>
        {isVisible ? password : 'password'}
      </p>
      {copied && (
        <span className="absolute -top-6 left-0 text-[8px] font-black text-emerald-400 uppercase tracking-widest animate-fade-in-up">
          Copied!
        </span>
      )}
    </div>
  );
};

const FounderHub: React.FC<FounderHubProps> = ({ onClose, users, students, onUploadSuccess }) => {
  const engagementData = [
    { day: 'Mon', velocity: 45 },
    { day: 'Tue', velocity: 52 },
    { day: 'Wed', velocity: 48 },
    { day: 'Thu', velocity: 72 },
    { day: 'Fri', velocity: 65 },
    { day: 'Sat', velocity: 38 },
    { day: 'Sun', velocity: 30 },
  ];

  return (
    <div className="fixed inset-0 z-[1000] bg-slate-950/95 backdrop-blur-xl flex justify-center overflow-y-auto no-scrollbar py-10 px-4">
      <div className="w-full max-w-[1000px] bg-[#111827] rounded-[3rem] border border-white/5 shadow-2xl flex flex-col relative h-fit">
        
        {/* Header Section */}
        <div className="p-8 border-b border-white/5 flex justify-between items-center">
            <h2 className="text-white font-black text-xl uppercase italic tracking-tighter">Institutional Founder Command Hub</h2>
            <button 
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all border border-white/5"
            >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>

        <div className="p-8 space-y-12">
            {/* Top Stats Diagnostic Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-[#111827] p-8 rounded-[2.5rem] border border-indigo-500/20 text-center flex flex-col items-center justify-center min-h-[180px] shadow-lg shadow-indigo-500/5">
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Total Registered Identities</p>
                    <p className="text-7xl font-black text-white italic">{users.length}</p>
                </div>
                <div className="bg-[#111827] p-8 rounded-[2.5rem] border border-emerald-500/20 text-center flex flex-col items-center justify-center min-h-[180px] shadow-lg shadow-emerald-500/5">
                    <p className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-4">Engagement Score</p>
                    <p className="text-7xl font-black text-white italic">92.4%</p>
                </div>
                <div className="bg-[#111827] p-8 rounded-[2.5rem] border border-rose-500/20 text-center flex flex-col items-center justify-center min-h-[180px] shadow-lg shadow-rose-500/5">
                    <p className="text-[9px] font-black text-rose-400 uppercase tracking-[0.2em] mb-4">Compliance Score</p>
                    <p className="text-7xl font-black text-white italic">A+</p>
                </div>
            </div>

            {/* Engagement Velocity Visualization */}
            <div className="bg-[#1a2234]/40 p-10 rounded-[3.5rem] border border-white/5 shadow-inner">
                <h3 className="text-white font-black text-sm uppercase italic tracking-[0.2em] mb-10">Platform Engagement Velocity</h3>
                <div className="h-[320px] w-full">
                    <ResponsiveContainer width="100%" height="100%" debounce={100}>
                        <AreaChart data={engagementData}>
                            <defs>
                                <linearGradient id="velocityGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#5355f3" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#5355f3" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                            <XAxis 
                                dataKey="day" 
                                stroke="#475569" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false} 
                                dy={15}
                                tickFormatter={(val) => val.toUpperCase()}
                            />
                            <YAxis 
                                stroke="#475569" 
                                fontSize={10} 
                                tickLine={false} 
                                axisLine={false} 
                                dx={-10}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0b1120', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                                itemStyle={{ color: '#818cf8', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10px' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="velocity" 
                                stroke="#5355f3" 
                                strokeWidth={4}
                                fillOpacity={1} 
                                fill="url(#velocityGrad)" 
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-center text-[9px] font-black text-gray-600 uppercase tracking-[0.4em] mt-10 italic">Live data stream filtered by academic week cycle.</p>
            </div>

            {/* Registry & Activity Logs Audit */}
            <div className="bg-[#1a2234]/40 p-10 rounded-[3.5rem] border border-white/5">
                <div className="flex justify-between items-center mb-10">
                    <h3 className="text-white font-black text-sm uppercase italic tracking-[0.2em]">Identity Registry & Activity Logs</h3>
                    <div className="flex items-center gap-3 px-5 py-2 bg-emerald-600/10 border border-emerald-500/20 rounded-full">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></span>
                        <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.1em]">Live Auto-Refresh Active</span>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] border-b border-white/5">
                                <th className="pb-8 px-4">Identity</th>
                                <th className="pb-8 px-4">Secure Credentials</th>
                                <th className="pb-8 px-4 text-center">Institutional Role</th>
                                <th className="pb-8 px-4 text-center">Engagement Time</th>
                                <th className="pb-8 px-4 text-right">Status Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {users.map(u => (
                                <tr key={u.id} className="group hover:bg-white/[0.01] transition-colors">
                                    <td className="py-8 px-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-indigo-400 font-black text-xs border border-white/10 group-hover:border-indigo-500/30">
                                                {u.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-white font-black uppercase italic text-sm tracking-tight">{u.name}</p>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-8 px-4">
                                        <PasswordCell password={u.password} />
                                    </td>
                                    <td className="py-8 px-4 text-center">
                                        <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.1em] border ${
                                            u.role === UserRole.Teacher ? 'bg-indigo-600/10 text-indigo-400 border-indigo-500/20' : 
                                            u.role === UserRole.Student ? 'bg-blue-600/10 text-blue-400 border-blue-500/20' :
                                            'bg-rose-600/10 text-rose-400 border-rose-500/20'
                                        }`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="py-8 px-4 text-center">
                                        <p className="text-white font-black text-xs">0 Mins</p>
                                        <p className="text-[9px] text-gray-600 uppercase font-black tracking-widest">Active Session</p>
                                    </td>
                                    <td className="py-8 px-4 text-right">
                                        <div className="flex items-center justify-end gap-6">
                                            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-lg border border-white/5">
                                                <span className={`w-1.5 h-1.5 rounded-full ${u.lastActive && Date.now() - u.lastActive < 600000 ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`}></span>
                                                <span className="text-[9px] font-black text-gray-500 uppercase">{u.lastActive && Date.now() - u.lastActive < 600000 ? 'Active' : 'Idle'}</span>
                                            </div>
                                            <button className="text-gray-600 hover:text-rose-500 transition-all opacity-20 group-hover:opacity-100 transform group-hover:scale-110">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Integrated Resource Sync Section */}
            <div className="space-y-8 bg-[#1a2234]/40 p-10 rounded-[3.5rem] border border-white/5">
                <h3 className="text-white font-black text-sm uppercase italic tracking-[0.2em]">Global Resource Sync (Master PDFs)</h3>
                <FileManager mode="teacher" onUploadSuccess={onUploadSuccess} />
            </div>

            {/* Footer Terminal Lock Action */}
            <div className="pb-12 pt-6">
                <button 
                    onClick={onClose}
                    className="w-full py-5 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-[0.4em] rounded-2xl transition-all shadow-2xl shadow-indigo-600/30 active:scale-[0.98] text-sm"
                >
                    Lock Founder Terminal
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FounderHub;

import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-950/50 border-t border-gray-800 mt-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                    <div className="xl:col-span-1">
                        <div className="flex items-center gap-2">
                            <svg className="h-8 w-8 text-indigo-400" width="24" height="24" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0" /><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0" /><line x1="3" y1="6" x2="3" y2="19" /><line x1="12" y1="6" x2="12" y2="19" /><line x1="21" y1="6" x2="21" y2="19" /></svg>
                            <h2 className="text-xl font-bold text-white tracking-tight">Smart Curriculum</h2>
                        </div>
                        <p className="mt-4 text-gray-400 text-sm max-w-xs leading-relaxed">
                            An intelligent dashboard for modern education, enhancing online classes and student engagement with state-of-the-art AI analysis.
                        </p>
                    </div>

                    <div className="bg-white/[0.02] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl">
                        <h3 className="text-white font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-3 mb-6">
                            <span className="text-base">🔐</span> Security & Data Safety
                        </h3>
                        <ul className="grid grid-cols-1 gap-4">
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                Each user sees only their own data
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span>
                                Secure cloud storage & session handling
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                Role-based access logic
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
                                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                                Anti-cheating & No data misuse
                            </li>
                        </ul>
                    </div>

                    <div className="bg-white/[0.02] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl">
                        <h3 className="text-white font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-3 mb-6">
                            <span className="text-base">🚀</span> UX & Performance
                        </h3>
                        <ul className="grid grid-cols-1 gap-4">
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full"></span>
                                Fast loads on Mobile & PC
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider">
                                <span className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full"></span>
                                Optimized for low network speed
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.3)]"></span>
                                No unnecessary reloads
                            </li>
                        </ul>
                    </div>

                    <div className="bg-white/[0.02] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl">
                        <h3 className="text-white font-black uppercase tracking-[0.2em] text-[10px] flex items-center gap-3 mb-6">
                            <span className="text-base">🔄</span> Intelligence & Error Handling
                        </h3>
                        <ul className="grid grid-cols-1 gap-4">
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
                                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full"></span>
                                Step-by-step loading on slow networks
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
                                <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.4)]"></span>
                                AI Suggestions & Real-time alerts
                            </li>
                            <li className="flex items-center gap-3 text-[11px] text-gray-400 font-bold uppercase tracking-wider leading-relaxed">
                                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse"></span>
                                Crash-free design & Clear messaging
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-widest">&copy; 2026 🐞StudyLink✨. All rights reserved.</p>
                    <div className="flex gap-6">
                        <span className="text-[10px] text-gray-600 font-black uppercase tracking-widest">v2.5.0 Resilience Stable</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;

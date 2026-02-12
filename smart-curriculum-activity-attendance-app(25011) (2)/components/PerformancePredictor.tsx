import React, { useState, useMemo, useEffect } from 'react';
import { Student, PerformancePrediction } from '../types';
import { predictStudentPerformance } from '../services/geminiService';
import Spinner from './Spinner';

interface PerformancePredictorProps {
  student: Student;
}

const PerformancePredictor: React.FC<PerformancePredictorProps> = ({ student }) => {
  const [prediction, setPrediction] = useState<PerformancePrediction | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const attendanceArr = useMemo(() => student?.attendance || [], [student?.attendance]);
  const progressArr = useMemo(() => student?.progress || [], [student?.progress]);

  const attendancePerc = useMemo(() => {
    if (attendanceArr.length === 0) return 100;
    return (attendanceArr.filter(a => a.status === 'Present').length / attendanceArr.length) * 100;
  }, [attendanceArr]);

  const scanSteps = [
    "Initializing Core Ledger Sync...",
    "Analyzing Institutional Attendance Traces...",
    "Correlating Syllabus Mastery Deltas...",
    "Evaluating Behavioral Consistency Indices...",
    "Synthesizing Predictive Performance Forecast..."
  ];

  useEffect(() => {
    if (isLoading) {
      const timer = setInterval(() => {
        setScanStep(prev => (prev < scanSteps.length - 1 ? prev + 1 : prev));
      }, 1500);
      return () => clearInterval(timer);
    } else {
      setScanStep(0);
    }
  }, [isLoading]);

  const handlePredict = async () => {
    if (attendanceArr.length === 0 && progressArr.length === 0) {
      setError('Insufficient historical data for a complete performance scan.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    try {
      const result = await predictStudentPerformance(student);
      if (result) {
        setPrediction(result);
      } else {
        setError('The AI diagnostic engine is currently unavailable. Please try again.');
      }
    } catch (err) {
      setError('A critical synchronization error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const getConfidenceColor = (confidence: string | undefined) => {
    if (!confidence) return 'text-gray-400';
    switch (confidence.toLowerCase()) {
      case 'high': return 'text-emerald-400';
      case 'medium': return 'text-amber-400';
      case 'low': return 'text-rose-400';
      default: return 'text-indigo-400';
    }
  };

  if (!student) return null;

  return (
    <div className="w-full space-y-12">
      {/* Pre-Scan Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl text-center">
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Attendance Sample</p>
              <p className="text-2xl font-black text-white">{attendanceArr.length} <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Logs</span></p>
          </div>
          <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl text-center">
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Registry Accuracy</p>
              <p className={`text-2xl font-black ${attendancePerc < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>{attendancePerc.toFixed(1)}%</p>
          </div>
          <div className="bg-slate-900/50 border border-white/5 p-6 rounded-3xl text-center">
              <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Curriculum Scope</p>
              <p className="text-2xl font-black text-white">{progressArr.length} <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">Subjects</span></p>
          </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-indigo-600/5 rounded-[3rem] border border-indigo-500/20 shadow-inner">
          <div className="relative">
             <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 border-4 border-indigo-400/10 border-b-indigo-400 rounded-full animate-spin-reverse"></div>
             </div>
          </div>
          <p className="mt-8 text-indigo-400 text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">{scanSteps[scanStep]}</p>
          <div className="w-64 h-1 bg-white/5 rounded-full mt-6 overflow-hidden">
             <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}></div>
          </div>
        </div>
      ) : error ? (
        <div className="text-center text-rose-400 p-12 bg-rose-950/20 border-2 border-rose-500/20 rounded-[2.5rem] shadow-2xl">
          <div className="w-16 h-16 bg-rose-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
             <svg className="w-8 h-8 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          </div>
          <p className="font-black uppercase tracking-[0.2em] mb-6">{error}</p>
          <button onClick={handlePredict} className="px-8 py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95">Retry Diagnostic Scan</button>
        </div>
      ) : prediction ? (
        <div className="animate-fade-in-up space-y-8">
            {/* Hero Grade Card */}
            <div className="bg-indigo-600/10 border-2 border-indigo-500/20 rounded-[3.5rem] p-12 text-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[40%] h-[140%] bg-indigo-500/5 blur-[100px] rounded-full rotate-45 pointer-events-none"></div>
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] mb-6">Institutional Grade Forecast</p>
                <h4 className="text-8xl font-black text-white tracking-tighter mb-8 italic drop-shadow-2xl">{prediction.predicted_performance}</h4>
                <div className="flex justify-center">
                    <span className={`px-8 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl backdrop-blur-md border border-white/5 bg-slate-900/80 ${getConfidenceColor(prediction.confidence_score)}`}>
                        {prediction.confidence_score} Scan Confidence
                    </span>
                </div>
            </div>

            {/* Preparation vs Practice vs Hard Work Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/80 p-8 rounded-[2.5rem] border border-white/5 shadow-xl transition-all hover:border-emerald-500/20 flex flex-col group">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                        <span className="text-xl">📚</span>
                    </div>
                    <h5 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Preparation Advice</h5>
                    <p className="text-gray-300 text-sm leading-relaxed font-medium italic flex-grow">
                      {prediction.preparation_advice}
                    </p>
                </div>
                <div className="bg-slate-900/80 p-8 rounded-[2.5rem] border border-white/5 shadow-xl transition-all hover:border-indigo-500/20 flex flex-col group">
                    <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center mb-6 border border-indigo-500/20 group-hover:scale-110 transition-transform">
                        <span className="text-xl">⚙️</span>
                    </div>
                    <h5 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Practice Strategy</h5>
                    <p className="text-gray-300 text-sm leading-relaxed font-medium italic flex-grow">
                      {prediction.practice_advice}
                    </p>
                </div>
                <div className="bg-slate-900/80 p-8 rounded-[2.5rem] border border-white/5 shadow-xl transition-all hover:border-amber-500/20 flex flex-col group">
                    <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 border border-amber-500/20 group-hover:scale-110 transition-transform">
                        <span className="text-xl">🔥</span>
                    </div>
                    <h5 className="text-amber-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Hard Work Factor</h5>
                    <p className="text-gray-300 text-sm leading-relaxed font-medium italic flex-grow">
                      {prediction.hard_work_analysis}
                    </p>
                </div>
            </div>
            
            {/* Logic & Rationale */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-950/50 p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
                    <h5 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Analytical Trace Rationale</h5>
                    <p className="text-gray-400 text-sm leading-loose font-medium italic">"{prediction.rationale}"</p>
                </div>
                <div className="bg-slate-950/50 p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
                    <h5 className="text-rose-400 text-[10px] font-black uppercase tracking-[0.4em] mb-4">Registry Impact Report</h5>
                    <p className="text-gray-400 text-sm leading-loose font-medium italic">{prediction.attendance_impact}</p>
                </div>
            </div>

            <div className="flex justify-center pt-8">
                <button
                onClick={handlePredict}
                className="px-10 py-5 bg-white/5 hover:bg-white/10 text-gray-500 hover:text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl transition-all border border-white/5 group flex items-center gap-3 active:scale-95"
                >
                <svg className="w-4 h-4 transition-transform group-hover:rotate-180 duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Regenerate Neural Analysis
                </button>
            </div>
        </div>
      ) : (
        <div className="flex flex-col items-center py-10 bg-slate-900/30 rounded-[3rem] border border-white/5">
          <div className="w-20 h-20 bg-indigo-600/10 rounded-full flex items-center justify-center mb-8 border border-indigo-500/20">
             <span className="text-3xl">📊</span>
          </div>
          <h3 className="text-2xl font-black text-white uppercase italic mb-4 tracking-tight">Institutional Performance Audit</h3>
          <p className="text-gray-500 text-sm max-w-md text-center mb-10 leading-relaxed font-medium">
            Initiate an AI-powered holistic scan of your academic traces including attendance, assignments, and behavioral indices to forecast your grade and identify preparation gaps.
          </p>
          <button
            onClick={handlePredict}
            className="px-14 py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-[0.4em] text-xs rounded-[2rem] transition-all shadow-[0_20px_40px_rgba(79,70,229,0.3)] hover:shadow-[0_25px_50px_rgba(79,70,229,0.4)] active:scale-95 group flex items-center gap-4 border border-indigo-400/30"
          >
            <span>Analyze & Predict Performance</span>
            <svg className="w-5 h-5 transition-transform group-hover:translate-x-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </button>
        </div>
      )}
      
      <style>{`
        @keyframes spin-reverse {
            from { transform: rotate(0deg); }
            to { transform: rotate(-360deg); }
        }
        .animate-spin-reverse {
            animation: spin-reverse 2s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default PerformancePredictor;
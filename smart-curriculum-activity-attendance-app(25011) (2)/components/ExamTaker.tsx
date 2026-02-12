
import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { Exam, Question } from '../types';

interface ExamTakerProps {
  exam: Exam;
  onClose: () => void;
  onSubmit: (answers: { [questionId: string]: string }, status: 'Completed' | 'Blocked', violationCount: number) => void;
  onNavigationViolation?: (count: number) => void;
}

const ExamTaker: React.FC<ExamTakerProps> = ({ exam, onClose, onSubmit, onNavigationViolation }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [questionId: string]: string }>({});
  const [timeLeft, setTimeLeft] = useState(exam.durationMinutes * 60);
  const [violations, setViolations] = useState(0);
  const [isWarningVisible, setIsWarningVisible] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);
  const violationsRef = useRef(violations);
  useEffect(() => { violationsRef.current = violations; }, [violations]);
  const hasMounted = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => { hasMounted.current = true; }, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
        if (document.hidden) {
            if (isWarningVisible || isBlocked || !hasMounted.current) return;

            const newViolationCount = violationsRef.current + 1;
            setViolations(newViolationCount);
            onNavigationViolation?.(newViolationCount);

            if (newViolationCount < 3) {
                setIsWarningVisible(true);
            } else if (newViolationCount >= 3) {
                setIsBlocked(true);
                handleFinalSubmit('Blocked', newViolationCount);
            }
        }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isWarningVisible, isBlocked, onNavigationViolation]);

  const handleFinalSubmit = useCallback((status: 'Completed' | 'Blocked' = 'Completed', countOverride?: number) => {
    onSubmit(answersRef.current, status, countOverride ?? violationsRef.current);
  }, [onSubmit]);

  useEffect(() => {
    if (timeLeft <= 0 || isBlocked) return;
    const timerId = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timerId);
  }, [isBlocked, timeLeft]);

  useEffect(() => {
    if (timeLeft === 0 && !isBlocked) handleFinalSubmit('Completed');
  }, [timeLeft, handleFinalSubmit, isBlocked]);

  if (!exam.questions || exam.questions.length === 0) {
    return ReactDOM.createPortal(
        <div className="fixed inset-0 bg-slate-950 z-[500] flex flex-col items-center justify-center p-8 text-white text-center">
            <div className="w-20 h-20 bg-amber-500/20 rounded-full flex items-center justify-center mb-6 border border-amber-500/30">
                <span className="text-4xl text-amber-500">⚠️</span>
            </div>
            <h2 className="text-3xl font-black uppercase italic mb-4">No Questions Configured</h2>
            <p className="text-gray-400 mb-8 max-w-md">This exam record exists but does not contain any valid question sets. Please contact faculty support.</p>
            <button onClick={onClose} className="px-10 py-4 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all">Exit Portal</button>
        </div>,
        document.body
    );
  }

  const currentQuestion: Question = exam.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / exam.questions.length) * 100;
  
  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-950 z-[500] grid grid-rows-[auto_1fr_auto] text-white overflow-hidden">
      
      {/* Security Warning Modal */}
      {isWarningVisible && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[510] flex items-center justify-center p-4">
            <div className="bg-slate-900 rounded-3xl p-10 w-full max-w-md text-center border-2 border-amber-500/50 shadow-2xl">
                <div className="text-5xl mb-6">{violations === 2 ? '🚨' : '📢'}</div>
                <h2 className="text-3xl font-black text-amber-400 uppercase italic mb-4">
                    {violations === 2 ? 'FINAL WARNING!' : 'Security Violation!'}
                </h2>
                <p className="text-gray-300 leading-relaxed">
                  The system detected you switched tabs or applications. Institutional policy allow only 2 warnings.
                </p>
                <div className={`mt-8 p-4 rounded-xl border mb-8 ${violations === 2 ? 'bg-rose-500/10 border-rose-500/20' : 'bg-amber-500/10 border-amber-500/20'}`}>
                    <p className={`font-bold uppercase tracking-widest text-xs ${violations === 2 ? 'text-rose-500' : 'text-amber-500'}`}>
                        {violations === 1 ? 'Warning 1 of 2 (Chance 1)' : 'Warning 2 of 2 (Final Chance)'}
                    </p>
                </div>
                <button onClick={() => setIsWarningVisible(false)} className="w-full py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 shadow-xl active:scale-95 transition-all">Return to Exam</button>
            </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[510] flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-10 w-full max-w-md text-center border-2 border-slate-700 shadow-2xl">
              <div className="text-5xl mb-6">🚪</div>
              <h2 className="text-3xl font-black text-white uppercase italic mb-4">Quit Exam?</h2>
              <p className="text-gray-400 leading-relaxed">
                Are you sure you want to exit? Your current progress will not be saved unless you submit.
              </p>
              <div className="mt-8 flex gap-4">
                <button onClick={() => setShowExitConfirm(false)} className="flex-1 py-4 bg-slate-800 text-white font-bold rounded-xl uppercase tracking-widest hover:bg-slate-700">Cancel</button>
                <button onClick={onClose} className="flex-1 py-4 bg-rose-600 text-white font-bold rounded-xl uppercase tracking-widest hover:bg-rose-500">Exit Now</button>
              </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[510] flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-3xl p-10 w-full max-w-md text-center border-2 border-emerald-500/30 shadow-2xl">
              <div className="text-5xl mb-6">✅</div>
              <h2 className="text-3xl font-black text-emerald-400 uppercase italic mb-4">Confirm Submit</h2>
              <p className="text-gray-300 leading-relaxed">
                You have answered {Object.keys(answers).length} out of {exam.questions.length} questions. Are you ready to finish?
              </p>
              <div className="mt-8 flex flex-col gap-4">
                <button onClick={() => handleFinalSubmit('Completed')} className="w-full py-4 bg-emerald-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 shadow-xl shadow-emerald-600/20 active:scale-95 transition-all">Yes, Submit My Exam</button>
                <button onClick={() => setShowSubmitConfirm(false)} className="w-full py-3 bg-slate-800 text-gray-400 font-bold rounded-xl uppercase tracking-widest hover:bg-slate-700">Back to Questions</button>
              </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <header className="px-6 py-6 bg-slate-900/50 border-b border-white/10 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setShowExitConfirm(true)} 
            className="p-3 bg-slate-800 hover:bg-rose-600/20 hover:text-rose-400 rounded-xl transition-all group"
            title="Exit Exam"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-black uppercase italic text-white tracking-tight">{exam.title}</h1>
            <div className="flex gap-4 mt-1">
               <span className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">{exam.subject}</span>
               <span className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Inquiry {currentQuestionIndex + 1} / {exam.questions.length}</span>
               <span className="text-rose-500 text-[10px] font-bold uppercase tracking-widest">Violations: {violations}/3</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
           <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Live Countdown</p>
           <div className={`text-xl sm:text-2xl font-mono font-black px-4 py-1 rounded-xl border ${timeLeft < 300 ? 'text-rose-400 bg-rose-400/10 border-rose-400/20 animate-pulse' : 'text-amber-400 bg-amber-400/10 border-amber-400/20'}`}>
             {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
           </div>
        </div>
      </header>
      
      {/* Main content area */}
      <main className="overflow-y-auto px-6 py-8 flex flex-col items-center no-scrollbar">
        {isBlocked && (
            <div className="bg-red-950/40 rounded-3xl p-12 text-center border-2 border-red-500/40 mt-10 max-w-lg shadow-2xl animate-fade-in-up">
                <div className="text-6xl mb-6">🚫</div>
                <h1 className="text-4xl font-black uppercase italic text-red-500 tracking-tighter">Exam Terminated</h1>
                <p className="mt-4 text-gray-300 leading-relaxed">All chances exhausted. Multiple navigation violations detected. Your progress has been logged and you are now blocked from further interaction.</p>
                <button onClick={onClose} className="mt-10 w-full py-4 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all">Return to Dashboard</button>
            </div>
        )}
        {!isBlocked && (
            <div className="w-full max-w-3xl flex flex-col">
                <div className="w-full bg-white/5 h-1.5 rounded-full mb-10 relative flex-shrink-0">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-sm rounded-full"></div>
                    <div className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500 relative shadow-[0_0_10px_rgba(99,102,241,0.5)]" style={{ width: `${progress}%` }}></div>
                </div>
                
                <div className="bg-[#1e293b] border border-white/5 p-6 sm:p-12 rounded-[2.5rem] shadow-2xl relative overflow-hidden min-h-[400px] flex flex-col">
                    <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600"></div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">Mandatory Question {currentQuestionIndex + 1}</h2>
                      {answers[currentQuestion.id] && <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">Saved <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg></span>}
                    </div>
                    <p className="text-xl sm:text-2xl text-white font-bold mb-10 leading-snug">{currentQuestion.text}</p>
                    
                    <div className="grid gap-3 sm:gap-4 mt-auto">
                        {(currentQuestion.options || []).map((opt, idx) => (
                            <label key={idx} className={`flex items-center p-5 rounded-2xl border-2 cursor-pointer transition-all active:scale-[0.99] ${answers[currentQuestion.id] === opt ? 'bg-indigo-600/20 border-indigo-500' : 'bg-black/20 border-white/5 hover:border-white/20'}`}>
                                <input 
                                  type="radio" 
                                  name={`question-${currentQuestion.id}`}
                                  checked={answers[currentQuestion.id] === opt} 
                                  onChange={() => setAnswers({...answers, [currentQuestion.id]: opt})} 
                                  className="w-5 h-5 mr-5 accent-indigo-500" 
                                />
                                <span className={`font-bold transition-colors ${answers[currentQuestion.id] === opt ? 'text-indigo-300' : 'text-gray-300'}`}>{opt}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="px-6 py-6 bg-slate-900/50 border-t border-white/10 flex justify-between items-center flex-shrink-0">
        <button 
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))} 
          disabled={currentQuestionIndex === 0 || isBlocked} 
          className="px-6 sm:px-10 py-4 bg-white/5 hover:bg-white/10 text-white font-black uppercase tracking-widest rounded-xl disabled:opacity-20 transition-all active:scale-95 text-xs sm:text-sm"
        >
          Prev
        </button>
        
        {currentQuestionIndex < exam.questions.length - 1 ? (
            <button 
              onClick={() => setCurrentQuestionIndex(prev => prev + 1)} 
              disabled={isBlocked} 
              className="px-8 sm:px-12 py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-indigo-500 shadow-xl shadow-indigo-600/20 active:scale-95 transition-all text-xs sm:text-sm"
            >
              Next
            </button>
        ) : (
            <button 
              onClick={() => setShowSubmitConfirm(true)} 
              disabled={isBlocked} 
              className="px-8 sm:px-12 py-4 bg-emerald-600 text-white font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 shadow-xl shadow-emerald-600/20 active:scale-95 transition-all text-xs sm:text-sm"
            >
              Final Submit
            </button>
        )}
      </footer>
    </div>,
    document.body
  );
};

export default ExamTaker;

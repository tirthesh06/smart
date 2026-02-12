
import React, { useState } from 'react';
import { Exam, ExamSubmission } from '../types';
import ExamTaker from './ExamTaker';
import AnimatedElement from './AnimatedElement';

interface ExamPortalProps {
  studentId: string;
  exams: Exam[];
  submissions: ExamSubmission[];
  onSubmitExam: (submission: Omit<ExamSubmission, 'id' | 'score' | 'studentName'>) => void;
}

const ExamPortal: React.FC<ExamPortalProps> = ({ studentId, exams, submissions, onSubmitExam }) => {
  const [takingExam, setTakingExam] = useState<Exam | null>(null);

  // Explicitly casting to tuple [string, ExamSubmission] with safety fallback for submissions prop
  const studentSubmissionsMap = new Map<string, ExamSubmission>(
    (submissions || []).map(s => [s.examId, s] as [string, ExamSubmission])
  );

  const handleSubmit = (answers: { [questionId: string]: string }, status: 'Completed' | 'Blocked', violationCount: number) => {
    if (!takingExam) return;
    onSubmitExam({
      examId: takingExam.id,
      studentId,
      answers,
      submittedAt: Date.now(),
      status,
      violationCount,
    });
    setTakingExam(null);
  };

  if (takingExam) {
    // A student cannot retake a blocked exam unless the teacher allows it (by deleting the submission).
    const existingSubmission = studentSubmissionsMap.get(takingExam.id);
    if (existingSubmission?.status === 'Blocked') {
        return (
            <div className="bg-red-950/40 p-12 rounded-[2.5rem] border border-rose-500/50 text-center animate-fade-in-up">
                 <div className="text-6xl mb-6">🚫</div>
                 <h2 className="text-3xl font-black mb-4 text-rose-500 uppercase italic italic">Exam Revoked</h2>
                 <p className="text-gray-300 leading-relaxed max-w-md mx-auto">Access to this exam registry has been permanently revoked due to critical security violations during surveillance.</p>
                 <p className="text-rose-400/60 mt-6 text-[10px] font-black uppercase tracking-widest">Protocol: NO RE-ENTRY ALLOWED</p>
                 <button onClick={() => setTakingExam(null)} className="mt-10 px-10 py-4 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95">Go Back to Portal</button>
            </div>
        );
    }
    return <ExamTaker exam={takingExam} onClose={() => setTakingExam(null)} onSubmit={handleSubmit} />;
  }

  return (
    <div className="bg-[#111827] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[400px]">
      <h2 className="text-indigo-400 text-2xl font-black uppercase italic mb-10 tracking-tight">Institutional Exam Portal</h2>
      {(exams || []).length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {exams.map((exam, index) => {
            const submission = studentSubmissionsMap.get(exam.id);
            const isBlocked = submission?.status === 'Blocked';
            return (
              <AnimatedElement key={exam.id} delay={index * 100}>
                <div className={`p-8 rounded-[2rem] border flex flex-col justify-between h-full transition-all group ${isBlocked ? 'bg-red-950/20 border-rose-500/30' : 'bg-gray-900/50 border-white/5 hover:border-indigo-500/30 shadow-xl'}`}>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase italic tracking-tight mb-1">{exam.title}</h3>
                    <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mb-6">{exam.subject}</p>
                    <div className="flex gap-6 text-[10px] font-black uppercase tracking-widest text-gray-500 border-t border-white/5 pt-4">
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span> {exam.questions?.length || 0} Questions</span>
                        <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-gray-600 rounded-full"></span> {exam.durationMinutes} Minutes</span>
                    </div>
                  </div>
                  <div className="mt-8">
                    {submission ? (
                      <div className={`text-center p-6 rounded-2xl border transition-all ${isBlocked ? 'bg-rose-500/10 border-rose-500/20' : 'bg-emerald-500/10 border-emerald-500/20 shadow-xl shadow-emerald-500/5'}`}>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-2 ${isBlocked ? 'text-rose-400' : 'text-emerald-400'}`}>
                            {isBlocked ? 'Security Block Active' : 'Registry Sync Complete'}
                        </p>
                        <p className="text-4xl font-black text-white italic tracking-tighter">{submission.score}%</p>
                        {isBlocked && <p className="text-[8px] font-black text-rose-500/60 uppercase tracking-widest mt-2">Violations: {submission.violationCount}/3</p>}
                      </div>
                    ) : (
                      <button 
                        onClick={() => setTakingExam(exam)}
                        className="w-full py-4 text-xs font-black text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20 active:scale-[0.98] uppercase tracking-[0.2em]"
                      >
                        Initiate Examination
                      </button>
                    )}
                  </div>
                </div>
              </AnimatedElement>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-gray-600 font-black uppercase tracking-[0.3em] text-sm italic">No exams available in registry for authorization.</p>
        </div>
      )}
    </div>
  );
};

export default ExamPortal;

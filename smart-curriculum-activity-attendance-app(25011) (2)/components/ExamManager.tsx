
import React, { useState, useMemo } from 'react';
import { User, Exam, ExamSubmission, Question } from '../types';
import Modal from './Modal';
import AnimatedElement from './AnimatedElement';

interface ExamManagerProps {
  user: User;
  exams: Exam[];
  examSubmissions: ExamSubmission[];
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onDeleteSubmission: (submissionId: string) => void;
}

const ExamForm: React.FC<{ exam?: Exam | null; onSave: (exam: Exam) => void; onClose: () => void; userId: string }> = ({ exam, onSave, onClose, userId }) => {
  const [title, setTitle] = useState(exam?.title || '');
  const [subject, setSubject] = useState(exam?.subject || '');
  const [duration, setDuration] = useState(exam?.durationMinutes || 30);
  const [questions, setQuestions] = useState<Question[]>(exam?.questions || []);
  const [error, setError] = useState('');

  const handleAddQuestion = () => {
    setQuestions([...questions, { id: `q-${Date.now()}`, text: '', options: ['', '', '', ''], correctAnswer: '' }]);
  };

  const handleQuestionChange = (index: number, field: 'text' | 'correctAnswer', value: string) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  };
  
  const handleOptionChange = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };
  
  const handleRemoveQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title || !subject || duration <= 0 || questions.length === 0) {
        setError('Please fill out the title, subject, duration, and add at least one question.');
        return;
    }
    for (const q of questions) {
        if (!q.text.trim() || q.options.some(opt => !opt.trim()) || !q.correctAnswer.trim()) {
            setError('All question fields, options, and correct answers must be filled out.');
            return;
        }
        if (!q.options.includes(q.correctAnswer)) {
            setError(`For question "${q.text.substring(0,20)}...", the correct answer must be one of the options.`);
            return;
        }
    }
    
    onSave({
        id: exam?.id || `exam-${Date.now()}`,
        title,
        subject,
        durationMinutes: duration,
        questions,
        createdBy: userId,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="p-2 space-y-4">
      {error && <div className="p-3 bg-red-900/50 text-red-300 rounded-lg text-sm">{error}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Exam Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full bg-gray-700/50 rounded-lg p-2" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Duration (Minutes)</label>
          <input type="number" value={duration} onChange={e => setDuration(Number(e.target.value))} className="w-full bg-gray-700/50 rounded-lg p-2" min="1" required />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-1">Subject</label>
        <input type="text" value={subject} onChange={e => setSubject(e.target.value)} className="w-full bg-gray-700/50 rounded-lg p-2" required />
      </div>
      <div className="space-y-4 pt-4 border-t border-gray-600">
        <h3 className="text-lg font-semibold text-white">Questions</h3>
        {questions.map((q, qIndex) => (
            <div key={q.id} className="p-4 bg-gray-900/50 rounded-lg border border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium text-gray-300">Question {qIndex + 1}</label>
                <button type="button" onClick={() => handleRemoveQuestion(qIndex)} className="text-red-400 hover:text-red-300 text-sm">Remove</button>
              </div>
              <textarea value={q.text} onChange={e => handleQuestionChange(qIndex, 'text', e.target.value)} placeholder="Question text" className="w-full bg-gray-700/50 rounded-lg p-2 text-sm" rows={2} required />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className="flex items-center gap-2">
                        <input type="radio" name={`correctAnswer-${q.id}`} value={opt} checked={q.correctAnswer === opt} onChange={e => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)} required />
                        <input type="text" value={opt} onChange={e => handleOptionChange(qIndex, oIndex, e.target.value)} placeholder={`Option ${oIndex + 1}`} className="w-full bg-gray-700/50 rounded-lg p-2 text-sm" required />
                    </div>
                ))}
              </div>
            </div>
        ))}
        <button type="button" onClick={handleAddQuestion} className="w-full py-2 border-2 border-dashed border-gray-600 rounded-lg text-gray-400 hover:bg-gray-700/50 hover:border-gray-500">
            + Add Question
        </button>
      </div>
      <div className="flex justify-end gap-4 pt-4">
        <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-600 rounded-lg hover:bg-gray-700">Cancel</button>
        <button type="submit" className="px-6 py-2 bg-green-600 rounded-lg hover:bg-green-700">Save Exam</button>
      </div>
    </form>
  )
};

const ExamManager: React.FC<ExamManagerProps> = ({ user, exams, examSubmissions, onSaveExam, onDeleteExam, onDeleteSubmission }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentExam, setCurrentExam] = useState<Exam | null>(null);
  const [viewingSubmissionsOf, setViewingSubmissionsOf] = useState<Exam | null>(null);

  const submissionsForViewing = useMemo(() => {
    if (!viewingSubmissionsOf) return [];
    return examSubmissions.filter(s => s.examId === viewingSubmissionsOf.id)
      .sort((a, b) => b.score - a.score);
  }, [examSubmissions, viewingSubmissionsOf]);

  const handleCreate = () => {
    setCurrentExam(null);
    setIsModalOpen(true);
  };
  
  const handleEdit = (exam: Exam) => {
    setCurrentExam(exam);
    setIsModalOpen(true);
  };

  const handleAllowRetake = (submissionId: string) => {
    if (window.confirm("Are you sure you want to allow this student to retake the exam? Their current submission will be permanently deleted.")) {
      onDeleteSubmission(submissionId);
    }
  };

  if (viewingSubmissionsOf) {
    return (
        <AnimatedElement className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h2 className="text-xl font-semibold text-indigo-400">Submissions for: <span className="text-white">{viewingSubmissionsOf.title}</span></h2>
                    <p className="text-sm text-gray-400">{submissionsForViewing.length} student(s) have completed this exam.</p>
                </div>
                <button onClick={() => setViewingSubmissionsOf(null)} className="px-4 py-2 bg-gray-600 rounded-lg text-sm hover:bg-gray-700">&larr; Back to Exams</button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b border-gray-600">
                        <tr>
                            <th className="p-3 text-[10px] font-black uppercase tracking-widest text-gray-500">Student Name</th>
                            <th className="p-3 text-[10px] font-black uppercase tracking-widest text-gray-500">Violations</th>
                            <th className="p-3 text-[10px] font-black uppercase tracking-widest text-gray-500">Status</th>
                            <th className="p-3 text-[10px] font-black uppercase tracking-widest text-gray-500">Score</th>
                            <th className="p-3 text-right text-[10px] font-black uppercase tracking-widest text-gray-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {submissionsForViewing.map(sub => (
                            <tr key={sub.id} className={`border-b border-gray-700 transition-colors ${sub.status === 'Blocked' ? 'bg-red-900/20' : 'hover:bg-gray-700/50'}`}>
                                <td className="p-3">
                                    <span className="font-bold text-white">{sub.studentName}</span>
                                    <div className="text-[10px] text-gray-400 uppercase tracking-widest">{new Date(sub.submittedAt).toLocaleString()}</div>
                                </td>
                                <td className="p-3">
                                    <span className={`font-black text-sm ${sub.violationCount >= 3 ? 'text-rose-500' : sub.violationCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                                        {sub.violationCount} / 3
                                    </span>
                                </td>
                                <td className="p-3">
                                    <div className="flex flex-col">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full w-fit ${
                                            sub.status === 'Blocked' ? 'bg-red-500/10 text-rose-500 border border-rose-500/20' : 
                                            sub.violationCount > 0 ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' : 
                                            'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                                        }`}>
                                            {sub.status === 'Blocked' ? '❌ Blocked (Cheated)' : sub.violationCount > 0 ? '⚠️ Warning' : '✅ Clean'}
                                        </span>
                                    </div>
                                </td>
                                <td className={`p-3 font-black text-lg ${sub.score > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>{sub.score}%</td>
                                <td className="p-3 text-right">
                                    {sub.status === 'Blocked' && (
                                        <button onClick={() => handleAllowRetake(sub.id)} className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-amber-600/20 text-amber-500 rounded-xl border border-amber-500/20 hover:bg-amber-600 hover:text-white transition-all active:scale-95">
                                            Allow Retake
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                         {submissionsForViewing.length === 0 && (
                            <tr>
                                <td colSpan={5} className="text-center p-20 text-gray-600 font-black uppercase tracking-[0.2em] italic">No submissions for this exam registry yet.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </AnimatedElement>
    )
  }

  return (
    <>
      {isModalOpen && (
        <Modal title={currentExam ? 'Edit Exam' : 'Create New Exam'} onClose={() => setIsModalOpen(false)}>
            <ExamForm exam={currentExam} onSave={(exam) => { onSaveExam(exam); setIsModalOpen(false); }} onClose={() => setIsModalOpen(false)} userId={user.id} />
        </Modal>
      )}
      <div className="bg-[#111827] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[400px]">
        
        {/* Anti-Cheating Visual Indicator */}
        <div className="mb-10 p-6 bg-indigo-600/10 border border-indigo-500/30 rounded-[2rem] flex items-center justify-between">
            <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20 animate-pulse">
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-white font-black uppercase italic text-lg tracking-tight">Exam Anti-Cheating Mode Active</h3>
                    <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em]">Full Surveillance Registry Integrated</p>
                </div>
            </div>
            <div className="hidden sm:flex items-center gap-3">
                <div className="flex -space-x-3">
                    <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-[#111827]"></div>
                    <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-[#111827]"></div>
                    <div className="w-8 h-8 rounded-full bg-slate-600 border-2 border-[#111827]"></div>
                </div>
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Students under monitoring</span>
            </div>
        </div>

        <div className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <h2 className="text-2xl font-black text-indigo-400 uppercase italic tracking-tight">Exam Management</h2>
          <button onClick={handleCreate} className="px-8 py-3.5 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/20 text-xs active:scale-95">
            + Create New Exam
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-white/5">
              <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="p-6">Title</th>
                <th className="p-6">Subject</th>
                <th className="p-6">Questions</th>
                <th className="p-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.length > 0 ? exams.map(exam => (
                <tr key={exam.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <td className="p-6 font-black text-white uppercase italic">{exam.title}</td>
                  <td className="p-6 text-indigo-400 font-bold text-sm tracking-tight">{exam.subject}</td>
                  <td className="p-6 font-black text-white">{exam.questions?.length || 0}</td>
                  <td className="p-6">
                    <div className="flex gap-3">
                        <button onClick={() => setViewingSubmissionsOf(exam)} className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl hover:bg-indigo-600 hover:text-white transition-all">Registry Logs</button>
                        <button onClick={() => handleEdit(exam)} className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-amber-600/10 text-amber-500 border border-amber-500/20 rounded-xl hover:bg-amber-600 hover:text-white transition-all">Edit</button>
                        <button onClick={() => onDeleteExam(exam.id)} className="text-[9px] font-black uppercase tracking-widest px-4 py-2 bg-rose-600/10 text-rose-500 border border-rose-500/20 rounded-xl hover:bg-rose-600 hover:text-white transition-all">Delete</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="text-center p-20 text-gray-600 font-black uppercase tracking-[0.3em] italic">No exams created in registry yet. Click "Create New Exam" to initialize.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default ExamManager;

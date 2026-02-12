import React, { useState, useMemo } from 'react';
import { Student, AssignmentStatus, Assignment, ProgressInsight } from '../types';
import AnimatedElement from './AnimatedElement';
import Modal from './Modal';
import ManualProgressForm from './ManualProgressForm';
import { generateProgressInsights, evaluateWorkWithAgent } from '../services/geminiService';
import Spinner from './Spinner';

interface ProgressTrackerProps {
  student: Student;
  onAddAssignment?: (subjectName: string, assignmentData: Omit<Assignment, 'id'>) => void;
  onUpdateAssignment?: (subjectName: string, assignmentData: Assignment) => void;
  onDeleteAssignment?: (subjectName: string, assignmentId: string) => void;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ student, onAddAssignment, onUpdateAssignment, onDeleteAssignment }) => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAssignment, setEditingAssignment] = useState<{ subjectName: string, assignment: Assignment } | null>(null);

    // State for AI insights
    const [insights, setInsights] = useState<ProgressInsight | null>(null);
    const [isLoadingInsights, setIsLoadingInsights] = useState(false);
    const [insightsError, setInsightsError] = useState<string | null>(null);

    // State for AI Marking Agent
    const [markingId, setMarkingId] = useState<string | null>(null);

    const handleGetInsights = async () => {
        setIsLoadingInsights(true);
        setInsightsError(null);
        setInsights(null);
        const result = await generateProgressInsights(student?.progress || [], student?.name || 'Student');
        if (result) {
            setInsights(result);
        } else {
            setInsightsError("Could not generate insights at this time. Please try again later.");
        }
        setIsLoadingInsights(false);
    };

    const handleAIMarking = async (subjectName: string, assignment: Assignment) => {
        if (!onUpdateAssignment) return;
        setMarkingId(assignment.id);
        
        const evaluation = await evaluateWorkWithAgent(subjectName, assignment);
        
        if (evaluation) {
            const updatedAssignment: Assignment = {
                ...assignment,
                score: evaluation.score,
                status: AssignmentStatus.Graded,
                notes: `${assignment.notes || ''}\n\n--- AI EVALUATION AGENT ---\n${evaluation.feedback}\n\nStrengths: ${(evaluation.strengths || []).join(', ')}\nImprovements: ${(evaluation.improvements || []).join(', ')}`
            };
            onUpdateAssignment(subjectName, updatedAssignment);
            alert(`✅ **AI Marking Complete!**\nScore: **${evaluation.score}/${assignment.maxScore}**\nCheck notes for feedback.`);
        } else {
            alert("❌ **Marking Agent Failed.** Please ensure your assignment notes contain enough detail for analysis.");
        }
        
        setMarkingId(null);
    };

    const handleEdit = (subjectName: string, assignment: Assignment) => {
        setEditingAssignment({ subjectName, assignment });
        setIsFormOpen(true);
    };

    const handleAdd = () => {
        setEditingAssignment(null);
        setIsFormOpen(true);
    };

    const handleDelete = (subjectName: string, assignmentId: string) => {
        if (onDeleteAssignment && window.confirm('🗑️ Are you sure you want to delete this entry? This action is permanent.')) {
            onDeleteAssignment(subjectName, assignmentId);
        }
    };

    const getStatusChipClass = (status: AssignmentStatus) => {
        switch (status) {
            case AssignmentStatus.Graded: return 'bg-green-600/50 text-green-200';
            case AssignmentStatus.Submitted: return 'bg-blue-600/50 text-blue-200';
            case AssignmentStatus.InProgress: return 'bg-purple-600/50 text-purple-200';
            case AssignmentStatus.Pending: return 'bg-yellow-600/50 text-yellow-200';
            case AssignmentStatus.NotStarted: return 'bg-gray-600/50 text-gray-200';
            case AssignmentStatus.Late: return 'bg-red-600/50 text-red-200';
            default: return 'bg-gray-600/50 text-gray-200';
        }
    };
    
    const existingSubjects = useMemo(() => (student?.progress || []).map(p => p.subjectName), [student?.progress]);

    const canPerformActions = onAddAssignment && onUpdateAssignment && onDeleteAssignment;

    const InsightsDisplay: React.FC<{ insights: ProgressInsight }> = ({ insights }) => (
        <AnimatedElement className="bg-gray-900/50 p-6 rounded-xl border border-indigo-500/50">
            <h3 className="text-xl font-black text-indigo-400 mb-4 uppercase tracking-tight">✨ AI Academic Analysis</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <h4 className="font-black text-green-400 mb-2 uppercase text-xs tracking-widest">Strengths 💪</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                        {(insights.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="font-black text-yellow-400 mb-2 uppercase text-xs tracking-widest">Growth Areas 👀</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-gray-300">
                        {(insights.areas_for_improvement || []).map((a, i) => <li key={i}>{a}</li>)}
                    </ul>
                </div>
                <div>
                    <h4 className="font-black text-blue-400 mb-2 uppercase text-xs tracking-widest">Next Steps 🚀</h4>
                    <p className="text-sm text-gray-300 italic">"{insights.actionable_advice}"</p>
                </div>
            </div>
        </AnimatedElement>
    );

    return (
        <>
            {isFormOpen && canPerformActions && (
                <Modal title={editingAssignment ? "Edit Progress Entry" : "Add Progress Update"} onClose={() => setIsFormOpen(false)}>
                    <ManualProgressForm 
                        onClose={() => setIsFormOpen(false)}
                        onSave={({ subjectName, assignment }) => {
                            if (editingAssignment) {
                                onUpdateAssignment(subjectName, { ...assignment, id: editingAssignment.assignment.id });
                            } else {
                                onAddAssignment(subjectName, assignment);
                            }
                            setIsFormOpen(false);
                        }}
                        existingSubjects={existingSubjects}
                        assignmentToEdit={editingAssignment}
                    />
                </Modal>
            )}
            <div className="space-y-8">
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Academic Progress</h2>
                    {canPerformActions && (
                        <button 
                            onClick={handleAdd}
                            className="px-6 py-2.5 font-black text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-all shadow-xl active:scale-95 uppercase tracking-widest text-xs"
                        >
                            + Log New Achievement
                        </button>
                    )}
                </div>

                 {(student?.progress || []).length > 0 && (
                    <AnimatedElement>
                        <div className="bg-gray-800/50 p-6 rounded-3xl border border-gray-700 shadow-2xl">
                             <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                                <h3 className="text-lg font-black text-white uppercase tracking-tight">AI Diagnostic Suite</h3>
                                <button onClick={handleGetInsights} disabled={isLoadingInsights} className="flex items-center justify-center gap-2 px-6 py-2 text-xs font-black text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 disabled:opacity-50 uppercase tracking-widest">
                                    {isLoadingInsights ? <Spinner /> : 'Run AI Progress Sync'}
                                </button>
                            </div>
                            {isLoadingInsights && <p className="text-center text-gray-400 animate-pulse font-bold">Scanning academic records...</p>}
                            {insightsError && <p className="text-center text-red-400 font-bold">{insightsError}</p>}
                            {insights && <InsightsDisplay insights={insights} />}
                        </div>
                    </AnimatedElement>
                )}
                
                <AnimatedElement>
                    <div className="bg-gray-800/50 p-4 sm:p-8 rounded-[2.5rem] border border-gray-700 shadow-2xl">
                        {(student?.progress || []).length === 0 ? (
                            <div className="text-center py-20">
                                <h3 className="text-2xl font-black text-white uppercase italic">Zero Data Trace</h3>
                                <p className="text-gray-400 mt-2 max-w-xl mx-auto font-medium">
                                    No academic progress detected in the ledger.
                                    {canPerformActions && ' Click **"Log New Achievement"** to initiate tracking.'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="border-b border-gray-600/50">
                                        <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
                                            <th className="p-4">Assignment / Milestone</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4">Metric</th>
                                            <th className="p-4 hidden lg:table-cell">Contextual Notes</th>
                                            <th className="p-4 text-right">Operations</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700/30">
                                        {(student?.progress || []).map((subject) => (
                                            <React.Fragment key={subject.subjectName}>
                                                <tr className="bg-gray-900/40">
                                                    <td colSpan={canPerformActions ? 5 : 4} className="p-4">
                                                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                                                            <h3 className="text-xl font-black text-indigo-400 uppercase tracking-tighter">{subject.subjectName}</h3>
                                                            <div className="w-full sm:w-64">
                                                                <div className="flex justify-between items-center text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1.5">
                                                                    <span>Syllabus Integration</span>
                                                                    <span>{subject.syllabusCompletion}%</span>
                                                                </div>
                                                                <div className="w-full bg-slate-950 rounded-full h-1.5 border border-white/5">
                                                                    <div className="bg-indigo-500 h-full rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)] transition-all duration-1000" style={{width: `${subject.syllabusCompletion}%`}}></div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                                {(subject.assignments || []).length > 0 ? subject.assignments.map(ass => (
                                                    <tr key={ass.id} className="hover:bg-white/[0.02] transition-colors group">
                                                        <td className="p-4 font-bold text-white text-sm">{ass.title}</td>
                                                        <td className="p-4">
                                                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-widest rounded-lg border ${getStatusChipClass(ass.status)}`}>
                                                                {ass.status}
                                                            </span>
                                                        </td>
                                                        <td className="p-4 font-black">
                                                            {ass.score !== undefined ? (
                                                                <span className={ass.score >= (ass.maxScore * 0.7) ? 'text-emerald-400' : 'text-amber-400'}>
                                                                    {ass.score} / {ass.maxScore}
                                                                </span>
                                                            ) : <span className="text-gray-600">—</span>}
                                                        </td>
                                                        <td className="p-4 text-xs text-gray-400 italic hidden lg:table-cell max-w-xs truncate" title={ass.notes}>{ass.notes || '—'}</td>
                                                        <td className="p-4 text-right">
                                                            <div className="flex gap-2 justify-end items-center">
                                                                {canPerformActions && ass.status !== AssignmentStatus.Graded && (
                                                                    <button 
                                                                        onClick={() => handleAIMarking(subject.subjectName, ass)}
                                                                        disabled={markingId === ass.id}
                                                                        className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl hover:bg-indigo-600 hover:text-white transition-all text-[9px] font-black uppercase tracking-[0.1em] disabled:opacity-50"
                                                                    >
                                                                        {markingId === ass.id ? <Spinner /> : '🤖 Mark with AI Agent'}
                                                                    </button>
                                                                )}
                                                                {canPerformActions && (
                                                                    <>
                                                                        <button onClick={() => handleEdit(subject.subjectName, ass)} className="p-2 text-indigo-400 hover:text-white transition-colors" aria-label="Edit entry">
                                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                                                        </button>
                                                                        <button onClick={() => handleDelete(subject.subjectName, ass.id)} className="p-2 text-gray-600 hover:text-rose-500 transition-colors" aria-label="Delete entry">
                                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                                        </button>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )) : (
                                                    <tr>
                                                       <td colSpan={canPerformActions ? 5 : 4} className="p-10 text-center text-gray-600 font-bold uppercase tracking-widest text-[10px] italic">Null Data: No milestones tracked for this subject.</td>
                                                    </tr>
                                                )}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </AnimatedElement>
            </div>
        </>
    );
};

export default ProgressTracker;
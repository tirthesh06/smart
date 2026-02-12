import React from 'react';
import { Student, LearningPath, SubjectProgress } from '../types';
import Modal from './Modal';
import RollAccountView from './RollAccountView';
import LearningPathGenerator from './LearningPathGenerator';
import LearningPathView from './LearningPathView';

interface StudentDetailsViewProps {
  student: Student;
  onClose: () => void;
  onPlanGenerated: (learningPath: LearningPath) => void;
  onUpdateSyllabusCompletion: (studentId: string, subjectName: string, completion: number) => void;
}

const StudentDetailsView: React.FC<StudentDetailsViewProps> = ({ student, onClose, onPlanGenerated, onUpdateSyllabusCompletion }) => {
  const attendance = student?.attendance || [];
  const totalClasses = attendance.length;
  const presentClasses = attendance.filter(a => a.status === 'Present').length;
  const attendancePercentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 100;

  // Static Weekly Schedule Mock for display
  const WEEKLY_SCHEDULE = [
    { day: 'Monday', subjects: ['Data Structures', 'Algorithms'] },
    { day: 'Tuesday', subjects: ['DMS', 'Computer Graphics'] },
    { day: 'Wednesday', subjects: ['Algorithms', 'Data Structures'] },
    { day: 'Thursday', subjects: ['Computer Graphics', 'DMS'] },
    { day: 'Friday', subjects: ['Major Project Lab', 'Seminar'] },
    { day: 'Saturday', subjects: ['Placement Training'] },
    { day: 'Sunday', subjects: ['Self Study / AI Path'] },
  ];

  const subjects = student?.progress || [];

  return (
    <Modal title={`Full Profile: ${student.name}`} onClose={onClose}>
      <div className="space-y-8 p-1 sm:p-2">
        {/* Profile Card Section */}
        <div className="flex flex-col md:flex-row gap-8 items-start bg-slate-900/40 p-6 rounded-[2rem] border border-white/5 shadow-inner">
            <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-indigo-600/30 flex-shrink-0 shadow-2xl relative">
                <img 
                    src={student.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&size=256`} 
                    alt={student.name} 
                    className="w-full h-full object-cover" 
                />
            </div>
            <div className="flex-1 space-y-4">
                <div>
                    <h3 className="text-3xl font-black text-white tracking-tighter uppercase italic">{student.name}</h3>
                    <p className="text-indigo-400 text-xs font-black uppercase tracking-[0.2em]">{student.rollNumber} • {student.department} Department</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Academic Year</p>
                        <p className="text-sm font-bold text-gray-200">{student.academicYear}</p>
                    </div>
                    <div className="bg-black/20 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] text-gray-500 font-black uppercase mb-1">Overall Status</p>
                        <span className={`px-2 py-0.5 text-[10px] font-black rounded uppercase ${student.isAccessBlocked ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {student.isAccessBlocked ? 'Access Blocked' : 'Fully Active'}
                        </span>
                    </div>
                </div>
            </div>
            <div className="text-right flex flex-col items-end gap-2">
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Attendance Efficacy</p>
                <p className={`text-5xl font-black italic tracking-tighter ${attendancePercentage < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {attendancePercentage.toFixed(1)}%
                </p>
                <p className="text-[9px] text-gray-500 font-black uppercase">{presentClasses} / {totalClasses} Records</p>
            </div>
        </div>

        {/* 7-Day Timetable & Subjects Display */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/40 p-6 rounded-[2rem] border border-white/5">
                <h3 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                    Weekly Institutional Schedule
                </h3>
                <div className="space-y-3">
                    {(WEEKLY_SCHEDULE || []).map((item) => (
                        <div key={item.day} className="flex justify-between items-center p-3 bg-black/20 rounded-xl border border-white/5 group hover:border-indigo-500/30 transition-all">
                            <span className="text-xs font-black text-white uppercase tracking-widest">{item.day}</span>
                            <div className="flex gap-2">
                                {(item.subjects || []).map((sub, i) => (
                                    <span key={i} className="text-[9px] font-bold text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">{sub}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-slate-900/40 p-6 rounded-[2rem] border border-white/5 flex flex-col">
                <h3 className="text-emerald-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    Syllabus Integration Points
                </h3>
                <div className="flex-1 space-y-4">
                    {subjects.length > 0 ? subjects.map(subject => (
                        <div key={subject.subjectName} className="p-4 bg-black/20 rounded-xl border border-white/5 relative overflow-hidden group">
                            <div className="flex justify-between items-center mb-2">
                                <label className="font-black text-white uppercase text-[10px] tracking-widest">{subject.subjectName}</label>
                                <span className="text-indigo-400 font-black text-[10px]">{subject.syllabusCompletion}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden shadow-inner">
                                <div 
                                    className="h-full bg-indigo-500 rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(99,102,241,0.5)]" 
                                    style={{ width: `${subject.syllabusCompletion}%` }}
                                />
                            </div>
                            <p className="text-[9px] text-gray-500 font-bold uppercase mt-2 italic truncate">"{subject.teacherFeedback}"</p>
                        </div>
                    )) : (
                        <div className="flex-1 flex items-center justify-center text-center p-8">
                            <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest italic">No subject tracking data synced.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
        
        {/* AI Learning Path Section */}
        <div className="bg-indigo-600/5 p-8 rounded-[2.5rem] border border-indigo-500/20 relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className="text-9xl">🤖</span>
            </div>
            <div className="relative z-10">
                <h3 className="text-indigo-400 text-2xl font-black uppercase italic mb-3 tracking-tight">Personalized AI Performance Node</h3>
                <p className="text-gray-400 text-sm mb-10 leading-relaxed max-w-lg font-medium">
                    Our neural network has analyzed attendance and curriculum traces to synthesize an optimal 7-day engagement cycle.
                </p>
                
                {student.learningPath ? (
                  <div className="space-y-8 animate-fade-in-up">
                    <LearningPathView learningPath={student.learningPath} />
                    <div className="flex justify-center">
                       <LearningPathGenerator student={student} onPlanGenerated={onPlanGenerated} />
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-center md:justify-start">
                      <LearningPathGenerator student={student} onPlanGenerated={onPlanGenerated} />
                  </div>
                )}
            </div>
        </div>
        
        {/* Full Ledger Section */}
        <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-white/5">
            <h3 className="text-rose-400 text-[10px] font-black uppercase tracking-[0.4em] mb-8 text-center italic">Verified Attendance Ledger</h3>
            <RollAccountView attendance={attendance} />
        </div>

        <div className="pt-4 border-t border-white/5 text-center">
            <button 
                onClick={onClose}
                className="px-12 py-4 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-2xl text-xs font-black uppercase tracking-[0.3em] transition-all border border-white/5 active:scale-95"
            >
                Close Profile Command
            </button>
        </div>
      </div>
    </Modal>
  );
};

export default StudentDetailsView;
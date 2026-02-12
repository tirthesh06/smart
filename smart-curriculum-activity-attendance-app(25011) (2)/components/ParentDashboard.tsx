
import React, { useState, useMemo } from 'react';
import { User, Student, UserRole, Notification, ParentMeeting, IDCardRequest, Exam, ExamSubmission } from '../types';
import Header from './Header';
import Chatbot from './Chatbot';
import RollAccountView from './RollAccountView';
import LearningPathView from './LearningPathView';
import PersonalizedSuggestions from './PersonalizedSuggestions';
import ProgressTracker from './ProgressTracker';
import AccountSettings from './AccountSettings';
import Footer from './Footer';
import AnimatedElement from './AnimatedElement';

interface ParentDashboardProps {
  user: User;
  onLogout: () => void;
  childData: Student;
  onUpdateUser: (user: User) => void;
  notifications: Notification[];
  onMarkNotificationRead: (notificationId: string, isRead: boolean) => void;
  parentMeetings: ParentMeeting[];
  onOpenFeedback: () => void;
  onIDCardRequestUpdate: (studentId: string, request: IDCardRequest) => void;
  onAddNotification: (userId: string, message: string, type: Notification['type']) => void;
  exams: Exam[];
  examSubmissions: ExamSubmission[];
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ 
  user, 
  onLogout, 
  childData, 
  onUpdateUser, 
  notifications, 
  onMarkNotificationRead,
  parentMeetings,
  onOpenFeedback,
  onIDCardRequestUpdate,
  onAddNotification,
  exams = [],
  examSubmissions = []
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  if (!childData) return null;

  const attendance = childData?.attendance || [];
  const totalClasses = attendance.length;
  const presentClasses = attendance.filter(a => a.status === 'Present').length;
  const attendancePercentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 100;

  // Filter submissions for this specific child
  const childSubmissions = useMemo(() => {
      return examSubmissions.filter(s => s.studentId === childData.id);
  }, [examSubmissions, childData.id]);

  return (
    <>
      <Header 
        user={user} 
        onLogout={onLogout} 
        onOpenSettings={() => setIsSettingsOpen(true)} 
        notifications={notifications || []} 
        onMarkNotificationRead={onMarkNotificationRead}
        onOpenFeedback={onOpenFeedback}
      />
      {isSettingsOpen && (
        <AccountSettings
            user={user}
            onUpdateUser={onUpdateUser}
            onClose={() => setIsSettingsOpen(false)}
        />
      )}
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-10">
          <h1 className="dashboard-title text-white italic tracking-tighter uppercase mb-2">Parent Command Center</h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Academic Ward: <span className="text-indigo-400">{childData.name}</span></p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <div className="bg-[#111827] p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="text-6xl">📊</span>
              </div>
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Overall Registry Presence</h3>
              <p className={`text-5xl font-black italic tracking-tighter ${attendancePercentage < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>{attendancePercentage.toFixed(1)}%</p>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-3">{presentClasses} of {totalClasses} classes loggs</p>
            </div>
             <div className="bg-[#111827] p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="text-6xl">⭐</span>
              </div>
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-4">Engagement Accolades</h3>
               <p className="text-5xl font-black italic tracking-tighter text-amber-400">{childData.points} <span className="text-sm font-bold uppercase tracking-widest text-gray-600">PTS</span></p>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-3">Verified Participation Impact</p>
            </div>
             <div className="bg-[#111827] p-8 rounded-[2rem] border border-white/5 shadow-2xl flex flex-col justify-center bg-indigo-600/5 border-indigo-500/20">
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Neural Support Active</h3>
              <p className="text-gray-400 text-sm leading-relaxed font-medium">Inquiry about ward's performance? Utilize the AI Interface for real-time diagnostic reports.</p>
            </div>
        </div>

        {/* Institutional Exam Registry Section */}
        <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl mb-12 overflow-hidden">
            <h2 className="text-indigo-400 text-2xl font-black uppercase italic mb-10 tracking-tight">Institutional Exam Registry</h2>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                            <th className="pb-6 px-4">Exam Details</th>
                            <th className="pb-6 px-4">Status</th>
                            <th className="pb-6 px-4">Security Record</th>
                            <th className="pb-6 px-4 text-right">Metric</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {exams.length > 0 ? exams.map(exam => {
                            const submission = childSubmissions.find(s => s.examId === exam.id);
                            return (
                                <tr key={exam.id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="py-8 px-4">
                                        <p className="font-black text-white uppercase italic text-lg tracking-tight">{exam.title}</p>
                                        <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest mt-1">{exam.subject}</p>
                                    </td>
                                    <td className="py-8 px-4">
                                        <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg ${
                                            submission ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' : 'bg-gray-800 text-gray-500 border border-white/5'
                                        }`}>
                                            {submission ? 'Attempted ✓' : 'Missed / Pending'}
                                        </span>
                                    </td>
                                    <td className="py-8 px-4">
                                        {submission ? (
                                            <div className="flex flex-col gap-1">
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${submission.status === 'Blocked' ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                    {submission.status === 'Blocked' ? '❌ Security Blocked' : '✅ Integrity Verified'}
                                                </span>
                                                <p className="text-[9px] text-gray-500 font-bold uppercase">Violations: {submission.violationCount}/3</p>
                                            </div>
                                        ) : <span className="text-gray-600 text-xs">—</span>}
                                    </td>
                                    <td className="py-8 px-4 text-right">
                                        {submission ? (
                                            <p className={`text-3xl font-black italic tracking-tighter ${submission.score >= 75 ? 'text-emerald-500' : 'text-amber-500'}`}>
                                                {submission.score}%
                                            </p>
                                        ) : <span className="text-gray-600 font-black text-2xl">—</span>}
                                    </td>
                                </tr>
                            );
                        }) : (
                            <tr>
                                <td colSpan={4} className="py-20 text-center text-gray-600 font-black uppercase tracking-[0.4em] text-sm italic">
                                    NO EXAM RECORDS DETECTED IN REGISTRY.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>

        <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl mb-12">
            <h2 className="text-indigo-400 text-2xl font-black uppercase italic mb-10 tracking-tight">Parent-Teacher Consultation</h2>
            <div className="space-y-6">
              {(parentMeetings || []).length > 0 ? parentMeetings.map(m => {
                const now = Date.now();
                const endTime = m.scheduledTime + (m.durationMinutes * 60000);
                const isOngoing = now >= m.scheduledTime && now <= endTime;
                const isPast = now > endTime;

                return (
                  <div key={m.id} className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between items-center gap-6 ${isPast ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-900/70 border-white/5 hover:border-indigo-500/30'}`}>
                    <div>
                      <h3 className={`font-black text-xl uppercase italic tracking-tight ${isPast ? 'text-gray-600' : 'text-white'}`}>{m.topic}</h3>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{new Date(m.scheduledTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} • Secure Channel</p>
                    </div>
                    {isOngoing && m.status !== 'Completed' ? (
                      <a href={m.meetLink} target="_blank" rel="noopener noreferrer" className="px-10 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl transition-all animate-pulse shadow-xl shadow-emerald-600/20 text-xs">Join Session</a>
                    ) : (
                      <span className="px-8 py-2.5 bg-gray-800 text-gray-600 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5">
                        {isPast ? 'Registry Concluded' : 'Pending Start Time'}
                      </span>
                    )}
                  </div>
                );
              }) : (
                <div className="flex flex-col items-center justify-center py-20">
                   <p className="text-gray-600 font-black uppercase tracking-[0.4em] text-sm text-center italic">NO ACTIVE SESSIONS SCHEDULED.</p>
                </div>
              )}
            </div>
        </div>

        <div className="mb-12">
            <ProgressTracker student={childData} />
        </div>

        <div className="mb-12">
          <PersonalizedSuggestions student={childData} />
        </div>

        {childData.learningPath && (
          <div className="mb-12">
            <LearningPathView learningPath={childData.learningPath} />
          </div>
        )}

        <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl">
            <h2 className="text-rose-400 text-[10px] font-black uppercase tracking-[0.4em] mb-10 italic text-center">Verified Performance Ledger</h2>
            <RollAccountView attendance={attendance} />
        </div>

      </main>
      <Chatbot 
        context={`User is a parent named ${user.name}, viewing data for their child, ${childData.name}.`} 
        userRole={UserRole.Parent}
      />
      <Footer />
    </>
  );
};

export default ParentDashboard;

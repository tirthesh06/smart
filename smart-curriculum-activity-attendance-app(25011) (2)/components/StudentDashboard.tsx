import React, { useState, useMemo } from 'react';
import { User, Student, LearningPath, LeaveApplication, Exam, ExamSubmission, UserRole, LiveClass, ParentMeeting, Assignment, Notification, Skill, IDCardRequest, StudentTask, Club, Event, EventRegistration, Complaint } from '../types';
import Header from './Header';
import Chatbot from './Chatbot';
import RollAccountView from './RollAccountView';
import StudentLearningPlanner from './StudentLearningPlanner';
import FileManager from './FileManager';
import PerformancePredictor from './PerformancePredictor';
import SharedLinksView from './SharedLinksView';
import ProgressTracker from './ProgressTracker';
import { calculateDistanceToCampus, ALLOWED_RADIUS } from '../utils/geolocation';
import AccountSettings from './AccountSettings';
import ExamPortal from './ExamPortal';
import LiveClassesView from './LiveClassesView';
import Footer from './Footer';
import LeaveApplicationManager from './LeaveApplicationManager';
import StudentComplaintForm from './StudentComplaintForm';

interface StudentDashboardProps {
  user: User;
  onLogout: () => void;
  studentData: Student;
  onPlanUpdate: (learningPath: LearningPath) => void;
  onUpdateUser: (user: User) => void;
  leaveApplications: LeaveApplication[];
  onApplyForLeave: (applicationData: Omit<LeaveApplication, 'id' | 'status' | 'applicationDate'>) => void;
  exams: Exam[];
  examSubmissions: ExamSubmission[];
  onSubmitExam: (submission: Omit<ExamSubmission, 'id' | 'score' | 'studentName'>) => void;
  liveClasses: LiveClass[];
  parentMeetings: ParentMeeting[];
  onSelfMarkAttendance: (studentId: string, liveClass: LiveClass) => void;
  onAddAssignment: (studentId: string, subjectName: string, assignmentData: Omit<Assignment, 'id'>) => void;
  onUpdateAssignment: (studentId: string, subjectName: string, assignmentData: Assignment) => void;
  onDeleteAssignment: (studentId: string, subjectName: string, assignmentId: string) => void;
  notifications: Notification[];
  onMarkNotificationRead: (notificationId: string, isRead: boolean) => void;
  onAddSkill: (studentId: string, skillData: Omit<Skill, 'id'>) => void;
  onUpdateSkill: (studentId: string, updatedSkill: Skill) => void;
  onDeleteSkill: (studentId: string, skillId: string) => void;
  onIDCardRequestUpdate?: (studentId: string, request: IDCardRequest) => void;
  isTakingExam?: boolean;
  isExamChatBlocked?: boolean;
  studentTasks: StudentTask[];
  onUpdateStudentTaskStatus: (taskId: string, status: StudentTask['status']) => void;
  clubs: Club[];
  events: Event[];
  eventRegistrations: EventRegistration[];
  onRegisterForEvent: (event: Event) => void;
  onRaiseComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  user, onLogout, studentData, onPlanUpdate, onUpdateUser, 
  leaveApplications = [], onApplyForLeave, exams = [], examSubmissions = [], 
  onSubmitExam, liveClasses = [], parentMeetings = [], onSelfMarkAttendance, 
  onAddAssignment, onUpdateAssignment, onDeleteAssignment, 
  notifications = [], onMarkNotificationRead, isTakingExam, isExamChatBlocked,
  studentTasks = [], onUpdateStudentTaskStatus,
  clubs = [], events = [], eventRegistrations = [], onRegisterForEvent,
  onRaiseComplaint
}) => {
  const tabs = [
    'LIVE CLASSES', 'EVENTS', 'PARENT MEETING', 'PROGRESS TRACKER', 'EXAM PORTAL', 'RAISE COMPLAINT', 'LEAVE APPLICATIONS', 'FULL ATTENDANCE RECORD', 'AI LEARNING PLANNER', 'FILES', 'IMPORTANT'
  ];
  
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [registrationMessage, setRegistrationMessage] = useState<string | null>(null);

  const handleEventRegistration = (event: Event) => {
    if (event.externalLink) {
        window.open(event.externalLink, '_blank');
    }
    onRegisterForEvent(event);
    setRegistrationMessage(`Successfully registered for: ${event.title}`);
    setTimeout(() => setRegistrationMessage(null), 5000);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'EVENTS': return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h2 className="text-indigo-400 text-2xl font-black uppercase italic tracking-tight">Institutional Events</h2>
                {registrationMessage && (
                    <div className="px-6 py-2 bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-xs font-black uppercase animate-fade-in-up">
                        {registrationMessage}
                    </div>
                )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(events || []).map(event => {
                    const isRegistered = eventRegistrations.some(r => r.eventId === event.id);
                    return (
                        <div key={event.id} className="bg-[#111827] rounded-[2rem] border border-white/5 overflow-hidden shadow-2xl group transition-all hover:scale-[1.02]">
                            {event.imageUrl && (
                                <div className="h-48 overflow-hidden relative">
                                    <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#111827] to-transparent opacity-60"></div>
                                </div>
                            )}
                            <div className="p-8 space-y-4">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-white font-black text-xl uppercase italic tracking-tight leading-tight">{event.title}</h3>
                                    <span className="bg-indigo-600/20 text-indigo-400 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">+{event.points} PTS</span>
                                </div>
                                <p className="text-gray-400 text-xs leading-relaxed font-medium line-clamp-3">{event.description}</p>
                                <div className="pt-4 border-t border-white/5 space-y-2">
                                    <div className="flex items-center gap-3 text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                                        <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        {new Date(event.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-500 text-[10px] font-bold uppercase tracking-widest">
                                        <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                        {event.location}
                                    </div>
                                    <div className="flex items-center gap-3 text-gray-400 text-[10px] font-black uppercase tracking-widest pt-2">
                                        <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[8px] text-indigo-400">FA</div>
                                        Organized by: {event.organizerName}
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleEventRegistration(event)}
                                    disabled={isRegistered}
                                    className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 shadow-xl ${isRegistered ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 cursor-default' : 'bg-[#5355f3] hover:bg-[#4345d9] text-white shadow-indigo-600/20'}`}
                                >
                                    {isRegistered ? 'REGISTERED ✓' : event.externalLink ? 'REGISTER (OPENS FORM)' : 'REGISTER NOW'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
      );
      case 'PROGRESS TRACKER': return <ProgressTracker student={studentData} onAddAssignment={(s, a) => onAddAssignment(user.id, s, a)} onUpdateAssignment={(s, a) => onUpdateAssignment(user.id, s, a)} onDeleteAssignment={(s, id) => onDeleteAssignment(user.id, s, id)} />;
      case 'FULL ATTENDANCE RECORD': return <RollAccountView attendance={studentData?.attendance || []} />;
      case 'EXAM PORTAL': return <ExamPortal studentId={user.id} exams={exams || []} submissions={examSubmissions || []} onSubmitExam={onSubmitExam} />;
      case 'RAISE COMPLAINT': return <StudentComplaintForm student={studentData} onRaiseComplaint={onRaiseComplaint} />;
      case 'AI LEARNING PLANNER': return <StudentLearningPlanner student={studentData} onPlanGenerated={onPlanUpdate} />;
      case 'LIVE CLASSES': return <LiveClassesView liveClasses={liveClasses || []} />;
      case 'LEAVE APPLICATIONS': return <LeaveApplicationManager student={studentData} applications={leaveApplications} onApplyForLeave={onApplyForLeave} />;
      case 'PARENT MEETING': return (
        <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[400px]">
            <h2 className="text-indigo-400 text-2xl font-black uppercase italic mb-10 tracking-tight">Parent-Teacher Consultation</h2>
            <div className="space-y-6">
              {(parentMeetings || []).length > 0 ? (
                parentMeetings.map(m => {
                  const now = Date.now();
                  const endTime = m.scheduledTime + (m.durationMinutes * 60000);
                  const isOngoing = now >= m.scheduledTime && now <= endTime;
                  const isPast = now > endTime;
                  
                  return (
                    <div key={m.id} className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between items-center gap-6 ${isPast ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-900/70 border-white/5 hover:border-indigo-500/30'}`}>
                      <div>
                        <h3 className={`font-black text-xl uppercase italic tracking-tight ${isPast ? 'text-gray-600' : 'text-white'}`}>{m.topic}</h3>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">{new Date(m.scheduledTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })} • Faculty Link: {m.meetLink ? 'Available' : 'Pending'}</p>
                      </div>
                      <div className="flex gap-3">
                        {isOngoing && m.status !== 'Completed' ? (
                            <a href={m.meetLink} target="_blank" rel="noopener noreferrer" className="px-10 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl transition-all animate-pulse shadow-xl shadow-emerald-600/20 text-xs">Join Now</a>
                        ) : (
                            <span className="px-8 py-2.5 bg-gray-800 text-gray-600 text-[10px] font-black uppercase tracking-widest rounded-xl border border-white/5">
                            {isPast ? 'Consultancy Concluded' : 'Wait for Scheduled Slot'}
                            </span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-24">
                   <p className="text-gray-600 font-black uppercase tracking-[0.4em] text-sm text-center italic">NO CONSULTANCY SESSIONS SCHEDULED IN REGISTRY.</p>
                </div>
              )}
            </div>
        </div>
      );
      case 'FILES': return <FileManager mode="student" studentData={studentData} />;
      case 'IMPORTANT': return <SharedLinksView />;
      default: return <div className="text-center py-20 text-gray-600 font-black uppercase tracking-widest italic">Node under construction...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1120]">
      <Header user={user} onLogout={onLogout} onOpenSettings={() => setIsSettingsOpen(true)} notifications={notifications} onMarkNotificationRead={onMarkNotificationRead} />
      {isSettingsOpen && <AccountSettings user={user} onUpdateUser={onUpdateUser} onClose={() => setIsSettingsOpen(false)} />}
      
      <main className="container mx-auto px-6 py-12">
        <div className="mb-12">
            <h1 className="dashboard-title text-white italic tracking-tighter uppercase mb-2">Student Dashboard</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Active Session: <span className="text-indigo-400">{user.name}</span></p>
            
            <nav className="mt-12 flex space-x-8 overflow-x-auto no-scrollbar border-b border-white/5">
                {tabs.map(t => (
                    <button 
                        key={t} 
                        onClick={() => setActiveTab(t)} 
                        className={`pb-4 px-1 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 whitespace-nowrap ${activeTab === t ? 'text-indigo-400 border-indigo-400' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
                    >
                        {t}
                    </button>
                ))}
            </nav>
        </div>
        
        {renderContent()}
      </main>

      <Chatbot 
        context={`Student ${user.name} portal.`} 
        userRole={UserRole.Student}
        isExamChatBlocked={isExamChatBlocked}
      />
      <Footer />
    </div>
  );
};

export default StudentDashboard;
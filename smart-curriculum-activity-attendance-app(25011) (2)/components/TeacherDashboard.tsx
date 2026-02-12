import React, { useState, useMemo, useRef } from 'react';
import { User, Student, UserRole, AttendanceRecord, LeaveApplication, Exam, ExamSubmission, Notification, Club, Event, EventRegistration, IDCardRequest, StudentTask, LiveClass, ParentMeeting, SyncAction, FeeRecord } from '../types';
import Header from './Header';
import Chatbot from './Chatbot';
import Modal from './Modal';
import AttendanceCamera from './AttendanceCamera';
import QRCodeScanner from './QRCodeScanner';
import ProgressTracker from './ProgressTracker';
import Footer from './Footer';
import FileManager from './FileManager';
import StudentTaskManager from './StudentTaskManager';
import RollAccountView from './RollAccountView';
import LeaveRequestManager from './LeaveRequestManager';
import LiveClassroom from './LiveClassroom';
import ParentMeetingManager from './ParentMeetingManager';
import StudentDetailsView from './StudentDetailsView';
import ExamManager from './ExamManager';
import LinkManager from './LinkManager';
import FeeManagement from './FeeManagement';
import ComplaintManager from './ComplaintManager';
import FounderHub from './FounderHub';

const ALL_SUBJECTS = ['DATA STRUCTURES', 'ALGORITHMS', 'COMPUTER GRAPHICS (CG)', 'DISTRICT MATHEMATICS STRUCTURE (DMS)'];

interface TeacherDashboardProps {
  user: User;
  onLogout: () => void;
  students: Student[];
  setStudents: (students: Student[] | ((prev: Student[]) => Student[])) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  onSetUsers: (users: User[] | ((prev: User[]) => User[])) => void;
  leaveApplications: LeaveApplication[];
  onUpdateLeaveStatus: (applicationId: string, status: 'Approved' | 'Rejected', teacherComment?: string) => void;
  exams: Exam[];
  examSubmissions: ExamSubmission[];
  onSaveExam: (exam: Exam) => void;
  onDeleteExam: (examId: string) => void;
  onDeleteSubmission: (submissionId: string) => void;
  liveClasses: LiveClass[];
  onScheduleClass: (newClass: LiveClass) => void;
  onDeleteClass: (classId: string) => void;
  onUpdateClassStatus: (classId: string, status: 'Live' | 'Completed') => void;
  parentMeetings: ParentMeeting[];
  onScheduleParentMeeting: (m: ParentMeeting) => void;
  onDeleteParentMeeting: (id: string) => void;
  onUpdateParentMeetingStatus: (id: string, status: 'Live' | 'Completed') => void;
  onUpdateSyllabusCompletion: (studentId: string, subjectName: string, completion: number) => void;
  notifications: Notification[];
  onMarkNotificationRead: (notificationId: string, isRead: boolean) => void;
  clubs: Club[];
  events: Event[];
  eventRegistrations: EventRegistration[];
  onCreateEvent: (event: Omit<Event, 'id'>) => void;
  onDeleteEvent: (eventId: string) => void;
  onIDCardRequestUpdate?: (studentId: string, request: IDCardRequest) => void;
  studentTasks: StudentTask[];
  onAddStudentTask: (task: StudentTask) => void;
  onDeleteStudentTask: (taskId: string) => void;
  users: User[];
  onAddNotification: (userId: string, message: string, type: Notification['type']) => void;
  isOnline?: boolean;
  onQueueSync?: (action: Omit<SyncAction, 'id' | 'timestamp'>) => void;
  isSyncing?: boolean;
  onUpdateFee: (studentId: string, feeRecord: FeeRecord) => void;
  onAddFee: (studentId: string, feeRecord: Omit<FeeRecord, 'id' | 'updatedAt'>) => void;
  onResolveComplaint: (studentId: string, complaintId: string, comment: string) => void;
  onNotifyAllStudents?: (message: string, type: Notification['type']) => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  user, onLogout, students = [], setStudents, onUpdateUser, onDeleteUser, onSetUsers,
  leaveApplications = [], onUpdateLeaveStatus, exams = [], examSubmissions = [], 
  onSaveExam, onDeleteExam, onDeleteSubmission, liveClasses = [], 
  onScheduleClass, onDeleteClass, onUpdateClassStatus, 
  parentMeetings = [], onScheduleParentMeeting, onDeleteParentMeeting, onUpdateParentMeetingStatus,
  onUpdateSyllabusCompletion,
  notifications = [], onMarkNotificationRead, onIDCardRequestUpdate,
  studentTasks = [], onAddStudentTask, onDeleteStudentTask,
  users = [], onAddNotification, isOnline, onQueueSync, isSyncing,
  events = [], onCreateEvent, onDeleteEvent, eventRegistrations = [],
  onUpdateFee, onAddFee, onResolveComplaint, onNotifyAllStudents
}) => {
  const tabs = [
    'DAILY ATTENDANCE', 'LIVE CLASS', 'PARENT MEETINGS', 'EVENTS', 'LEAVE REQUESTS', 'MANAGE EXAMS', 
    'ATTENDANCE RECORDS', 'STUDENT OVERVIEW', 'MANAGE FILES', 'MANAGE LINKS', 
    'MISSIONS', 'FEES MANAGEMENT', 'COMPLAINTS'
  ];
  
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string>(ALL_SUBJECTS[0]);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isFounderHubOpen, setIsFounderHubOpen] = useState(false);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({ name: '', rollNumber: '', department: '' });
  const [eventFormData, setEventFormData] = useState({ title: '', description: '', date: '', time: '', location: '', points: 10, externalLink: '', imageUrl: '' });
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const eventImageRef = useRef<HTMLInputElement>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleMarkAttendance = (studentId: string, status: 'Present' | 'Absent') => {
      const newRecord: AttendanceRecord = {
          date: todayStr,
          subject: selectedSubject,
          teacherName: user.name,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: status
      };

      setStudents(prev => (Array.isArray(prev) ? prev.map(s => {
          if (s.id === studentId) {
              const filtered = s.attendance.filter(a => !(a.date === todayStr && a.subject === selectedSubject));
              return { ...s, attendance: [...filtered, newRecord] };
          }
          return s;
      }) : []));
  };

  const handleQRScanSuccess = (studentId: string) => {
    handleMarkAttendance(studentId, 'Present');
    setIsQRScannerOpen(false);
    alert("Attendance marked successfully via registry node.");
  };

  const handleFaceScanClose = (updatedAttendance: { [studentId: string]: 'Present' | 'Absent' }) => {
    setStudents(prev => {
        if (!Array.isArray(prev)) return [];
        return prev.map(s => {
            if (updatedAttendance[s.id]) {
                const newRecord: AttendanceRecord = {
                    date: todayStr,
                    subject: selectedSubject,
                    teacherName: user.name,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    status: updatedAttendance[s.id]
                };
                const filtered = s.attendance.filter(a => !(a.date === todayStr && a.subject === selectedSubject));
                return { ...s, attendance: [...filtered, newRecord] };
            }
            return s;
        });
    });
    setIsCameraOpen(false);
  };

  const handleEventImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
            setEventFormData(prev => ({ ...prev, imageUrl: loadEvent.target?.result as string }));
        };
        reader.readAsDataURL(file);
    }
  };

  const handleCreateEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const scheduledDate = new Date(`${eventFormData.date}T${eventFormData.time}`).getTime();
    onCreateEvent({
        title: eventFormData.title,
        description: eventFormData.description,
        date: scheduledDate,
        location: eventFormData.location,
        points: eventFormData.points,
        imageUrl: eventFormData.imageUrl,
        organizerName: user.name,
        organizerId: user.id,
        externalLink: eventFormData.externalLink,
        clubId: 'generic'
    });
    setIsEventModalOpen(false);
    setEventFormData({ title: '', description: '', date: '', time: '', location: '', points: 10, externalLink: '', imageUrl: '' });
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const studentId = `user-${Date.now()}`;
    
    const newUser: User = {
      id: studentId,
      name: newStudentForm.name,
      email: `${newStudentForm.rollNumber.toLowerCase()}@school.com`,
      role: UserRole.Student,
      password: 'password123',
      registeredPhotoUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(newStudentForm.name)}&background=random`,
      enableScanOnLogin: false,
      lastActive: Date.now()
    };

    const newStudent: Student = {
      id: studentId,
      name: newStudentForm.name,
      rollNumber: newStudentForm.rollNumber,
      department: newStudentForm.department,
      academicYear: '1st Year (2024-25)',
      admissionStatus: 'Confirmed',
      attendance: [],
      learningPath: null,
      isAccessBlocked: false,
      behaviourStatus: 'Good',
      blockReason: null,
      progress: [],
      points: 0,
      skills: [],
      feeRecords: [],
      teacherRemarks: [],
      complaints: []
    };

    onSetUsers(prev => [...(Array.isArray(prev) ? prev : []), newUser]);
    setStudents(prev => [...(Array.isArray(prev) ? prev : []), newStudent]);
    
    setIsAddStudentModalOpen(false);
    setNewStudentForm({ name: '', rollNumber: '', department: '' });
  };

  const renderTabContent = () => {
    switch(activeTab) {
      case 'DAILY ATTENDANCE':
        return (
          <div className="space-y-10">
            <div>
              <h2 className="text-white font-black italic tracking-tighter uppercase mb-6 text-xl">Academic Class Selection</h2>
              <div className="flex flex-wrap gap-4">
                {ALL_SUBJECTS.map(sub => (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubject(sub)}
                    className={`px-8 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${selectedSubject === sub ? 'bg-[#5355f3] text-white border-transparent shadow-lg shadow-indigo-600/30' : 'bg-gray-800/40 text-gray-500 border-white/5 hover:border-white/20'}`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#111827] rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
              <div className="p-8 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em]">Live Registry: {selectedSubject}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                      <th className="p-8">Name</th>
                      <th className="p-8">Roll Number</th>
                      <th className="p-8">Department</th>
                      <th className="p-8">Attendance Status</th>
                      <th className="p-8 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {students.map(student => {
                      const todayRecord = student.attendance.find(a => a.date === todayStr && a.subject === selectedSubject);
                      return (
                        <tr key={student.id} className="hover:bg-white/[0.02] transition-colors group">
                          <td className="p-8">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-gray-500 font-black text-xs border border-white/5">
                                {student.name.charAt(0)}
                              </div>
                              <span className="font-black text-white italic">{student.name}</span>
                            </div>
                          </td>
                          <td className="p-8 text-gray-400 font-bold text-sm tracking-tight">{student.rollNumber}</td>
                          <td className="p-8 text-gray-400 font-bold text-sm tracking-tight">{student.department}</td>
                          <td className="p-8">
                            <div className="flex items-center gap-3">
                              <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg mr-2 ${
                                todayRecord ? (
                                  todayRecord.status === 'Present' ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' : 
                                  todayRecord.status === 'Absent' ? 'bg-rose-600/10 text-rose-400 border border-rose-500/20' : 
                                  'bg-amber-600/10 text-amber-400 border border-amber-500/20'
                                ) : 'bg-gray-800 text-gray-500 border border-white/5'
                              }`}>
                                {todayRecord ? todayRecord.status : 'Not Marked'}
                              </span>
                              <button onClick={() => handleMarkAttendance(student.id, 'Present')} className="w-8 h-8 rounded-lg bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-black text-[10px] hover:bg-emerald-600 hover:text-white transition-all active:scale-95">P</button>
                              <button onClick={() => handleMarkAttendance(student.id, 'Absent')} className="w-8 h-8 rounded-lg bg-rose-600/10 text-rose-400 border border-rose-500/20 flex items-center justify-center font-black text-[10px] hover:bg-rose-600 hover:text-white transition-all active:scale-95">A</button>
                            </div>
                          </td>
                          <td className="p-8 text-right">
                            <div className="flex justify-end gap-6">
                              <button onClick={() => setViewingStudent(student)} className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors">Details</button>
                              <button onClick={() => { if(window.confirm(`Permanently remove ${student.name} from institutional registry?`)) onDeleteUser(student.id); }} className="text-[10px] font-black uppercase tracking-widest text-rose-600 hover:text-rose-500 transition-colors">Delete</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
      case 'LIVE CLASS':
        return (
          <LiveClassroom
            user={user}
            students={students}
            liveClasses={liveClasses}
            onScheduleClass={onScheduleClass}
            onDeleteClass={onDeleteClass}
            onUpdateClassStatus={onUpdateClassStatus}
          />
        );
      case 'PARENT MEETINGS':
        return (
          <ParentMeetingManager 
            user={user}
            students={students}
            parentMeetings={parentMeetings}
            onScheduleMeeting={onScheduleParentMeeting}
            onDeleteMeeting={onDeleteParentMeeting}
            onUpdateMeetingStatus={onUpdateParentMeetingStatus}
          />
        );
      case 'EVENTS':
        return (
            <div className="space-y-8">
                <div className="flex justify-between items-center">
                    <h2 className="text-indigo-400 text-2xl font-black uppercase italic tracking-tight">College Event Hub</h2>
                    <button 
                        onClick={() => setIsEventModalOpen(true)}
                        className="px-8 py-3 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/20 text-xs active:scale-95"
                    >
                        + Organize New Event
                    </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {(events || []).map(event => {
                        const eventRegs = eventRegistrations.filter(r => r.eventId === event.id);
                        return (
                            <div key={event.id} className="bg-[#111827] rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl flex flex-col sm:flex-row h-full group">
                                {event.imageUrl && (
                                    <div className="sm:w-1/3 h-48 sm:h-auto relative overflow-hidden flex-shrink-0">
                                        <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                        <div className="absolute inset-0 bg-indigo-900/10 group-hover:bg-transparent transition-colors"></div>
                                    </div>
                                )}
                                <div className="p-8 flex-1 flex flex-col space-y-4">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-white font-black text-xl uppercase italic tracking-tight leading-tight">{event.title}</h3>
                                        <button onClick={() => onDeleteEvent(event.id)} className="text-gray-600 hover:text-rose-500 transition-colors">🗑️</button>
                                    </div>
                                    <div className="flex gap-4 text-[9px] font-black uppercase tracking-widest text-indigo-400">
                                        <span>{new Date(event.date).toLocaleDateString()}</span>
                                        <span>•</span>
                                        <span>{event.location}</span>
                                    </div>
                                    <div className="bg-black/20 p-4 rounded-2xl border border-white/5 flex-grow">
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mb-2">Registered Students ({eventRegs.length})</p>
                                        <div className="max-h-24 overflow-y-auto no-scrollbar space-y-1">
                                            {eventRegs.map(r => (
                                                <p key={r.studentId} className="text-[10px] text-gray-500 flex justify-between items-center">
                                                    <span>{r.studentName}</span>
                                                    <span className="text-[8px] opacity-50 uppercase">{new Date(r.registeredAt).toLocaleDateString()}</span>
                                                </p>
                                            ))}
                                            {eventRegs.length === 0 && <p className="text-[9px] text-gray-600 italic uppercase">No registrations logged yet.</p>}
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Points: {event.points}</span>
                                        {event.externalLink && (
                                            <a href={event.externalLink} target="_blank" rel="noopener noreferrer" className="text-[9px] font-black text-indigo-400 hover:underline uppercase tracking-widest">View External Portal</a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
      case 'LEAVE REQUESTS':
        return <LeaveRequestManager leaveApplications={leaveApplications} onUpdateLeaveStatus={onUpdateLeaveStatus} />;
      case 'MANAGE EXAMS':
        return (
          <ExamManager 
            user={user}
            exams={exams}
            examSubmissions={examSubmissions}
            onSaveExam={onSaveExam}
            onDeleteExam={onDeleteExam}
            onDeleteSubmission={onDeleteSubmission}
          />
        );
      case 'ATTENDANCE RECORDS':
        return <RollAccountView attendance={(students || []).flatMap(s => s.attendance || [])} />;
      case 'STUDENT OVERVIEW':
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {students.map(s => (
                    <div key={s.id} onClick={() => setViewingStudent(s)} className="bg-[#111827] p-8 rounded-[2rem] border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer group shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <span className="text-6xl italic">#{s.rollNumber}</span>
                        </div>
                        <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                            <span className="text-2xl font-black text-indigo-400 italic">{s.name.charAt(0)}</span>
                        </div>
                        <h3 className="text-xl font-black text-white italic uppercase tracking-tight mb-1">{s.name}</h3>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-4">{s.department} • {s.academicYear}</p>
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${s.isAccessBlocked ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{s.isAccessBlocked ? 'Access Terminated' : 'Registry Verified'}</span>
                        </div>
                    </div>
                ))}
            </div>
        );
      case 'MANAGE FILES':
        return <FileManager mode="teacher" onUploadSuccess={(fileName) => onNotifyAllStudents?.(`New institutional material uploaded: "${fileName}". Check your Files section.`, 'system')} />;
      case 'MANAGE LINKS':
        return <LinkManager user={user} onLinkAdded={(linkTitle) => onNotifyAllStudents?.(`New academic resource published: "${linkTitle}". Check Important Links.`, 'system')} />;
      case 'MISSIONS':
        return (
          <StudentTaskManager 
            user={user}
            students={students}
            tasks={studentTasks}
            onAdd={onAddStudentTask}
            onDelete={onDeleteStudentTask}
          />
        );
      case 'FEES MANAGEMENT':
        return <FeeManagement students={students} onUpdateFee={onUpdateFee} onAddFee={onAddFee} />;
      case 'COMPLAINTS':
        return <ComplaintManager students={students} onResolveComplaint={onResolveComplaint} />;
      default: return <div className="text-center py-20 text-gray-600 font-black uppercase tracking-widest italic">System sync needed for this node...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1120]">
      <Header user={user} onLogout={onLogout} onOpenSettings={() => {}} notifications={notifications} onMarkNotificationRead={onMarkNotificationRead} />
      
      {viewingStudent && (
          <StudentDetailsView 
            student={viewingStudent} 
            onClose={() => setViewingStudent(null)} 
            onPlanGenerated={(p) => setStudents(prev => (Array.isArray(prev) ? prev.map(s => s.id === viewingStudent.id ? {...s, learningPath: p} : s) : []))}
            onUpdateSyllabusCompletion={onUpdateSyllabusCompletion}
          />
      )}

      {isEventModalOpen && (
          <Modal title="Organize New Institutional Event" onClose={() => setIsEventModalOpen(false)}>
              <form onSubmit={handleCreateEventSubmit} className="p-4 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Event Title</label>
                            <input type="text" required value={eventFormData.title} onChange={e => setEventFormData({...eventFormData, title: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" placeholder="e.g., CodeRush 2024" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Date</label>
                                <input type="date" required value={eventFormData.date} onChange={e => setEventFormData({...eventFormData, date: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Time</label>
                                <input type="time" required value={eventFormData.time} onChange={e => setEventFormData({...eventFormData, time: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Location / Venue</label>
                            <input type="text" required value={eventFormData.location} onChange={e => setEventFormData({...eventFormData, location: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" placeholder="e.g., Seminar Hall A" />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Participation Points</label>
                            <input type="number" required value={eventFormData.points} onChange={e => setEventFormData({...eventFormData, points: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Visual Assets (Event Image)</label>
                            <div className="aspect-video w-full rounded-2xl border-2 border-dashed border-slate-800 bg-slate-900/50 flex flex-col items-center justify-center overflow-hidden relative">
                                {eventFormData.imageUrl ? (
                                    <img src={eventFormData.imageUrl} className="w-full h-full object-cover" alt="Event" />
                                ) : (
                                    <button type="button" onClick={() => eventImageRef.current?.click()} className="text-gray-600 hover:text-indigo-400 transition-colors flex flex-col items-center">
                                        <svg className="w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        <span className="text-[9px] font-black uppercase">Click to Sync Registry Image</span>
                                    </button>
                                )}
                                <input type="file" hidden ref={eventImageRef} onChange={handleEventImageUpload} accept="image/*" />
                            </div>
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">External Registration Portal (Optional)</label>
                            <input type="url" value={eventFormData.externalLink} onChange={e => setEventFormData({...eventFormData, externalLink: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" placeholder="e.g., https://forms.gle/..." />
                        </div>
                      </div>
                  </div>
                  <div>
                      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Event Abstract (Description)</label>
                      <textarea required rows={4} value={eventFormData.description} onChange={e => setEventFormData({...eventFormData, description: e.target.value})} className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-indigo-500 resize-none" placeholder="Detailed objective of the session..."></textarea>
                  </div>
                  <div className="flex gap-4 pt-4">
                      <button type="button" onClick={() => setIsEventModalOpen(false)} className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all">Cancel Request</button>
                      <button type="submit" className="flex-1 py-4 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all shadow-xl shadow-indigo-600/20">Publish To Registry</button>
                  </div>
              </form>
          </Modal>
      )}

      {isFounderHubOpen && (
          <FounderHub 
            onClose={() => setIsFounderHubOpen(false)} 
            users={users} 
            students={students} 
            onUploadSuccess={(fileName) => onNotifyAllStudents?.(`New institutional material uploaded via Founder Hub: "${fileName}".`, 'system')}
          />
      )}

      {isAddStudentModalOpen && (
        <Modal title="Add New Student Entity" onClose={() => setIsAddStudentModalOpen(false)}>
          <form onSubmit={handleAddStudentSubmit} className="p-4 space-y-6">
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Student Name</label>
              <input 
                type="text" 
                required 
                value={newStudentForm.name} 
                onChange={e => setNewStudentForm({ ...newStudentForm, name: e.target.value })} 
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
                placeholder="e.g., Rahul Sharma" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Roll Number</label>
              <input 
                type="text" 
                required 
                value={newStudentForm.rollNumber} 
                onChange={e => setNewStudentForm({ ...newStudentForm, rollNumber: e.target.value })} 
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
                placeholder="e.g., S2025-42" 
              />
            </div>
            <div>
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Department</label>
              <input 
                type="text" 
                required 
                value={newStudentForm.department} 
                onChange={e => setNewStudentForm({ ...newStudentForm, department: e.target.value })} 
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
                placeholder="e.g., COMPUTER SCIENCE" 
              />
            </div>
            <div className="flex gap-4 pt-4">
              <button 
                type="button" 
                onClick={() => setIsAddStudentModalOpen(false)} 
                className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="flex-1 py-4 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all shadow-xl shadow-indigo-600/20"
              >
                Add Student
              </button>
            </div>
          </form>
        </Modal>
      )}

      {isQRScannerOpen && (
        <QRCodeScanner 
          onClose={() => setIsQRScannerOpen(false)} 
          onScanSuccess={handleQRScanSuccess} 
        />
      )}

      {isCameraOpen && (
        <AttendanceCamera 
          students={students} 
          onClose={handleFaceScanClose} 
        />
      )}

      <main className="container mx-auto px-6 py-12">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="dashboard-title text-white italic tracking-tighter uppercase mb-1">Teacher Dashboard</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Faculty Session: <span className="text-indigo-400">{user.name}</span></p>
          </div>
          <div className="flex flex-wrap gap-3">
             <button onClick={() => setIsQRScannerOpen(true)} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-emerald-600/10 text-xs active:scale-95">SCAN ATTENDANCE QR</button>
             <button onClick={() => setIsCameraOpen(true)} className="px-6 py-3 bg-[#5355f3] hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/10 text-xs active:scale-95">CLASS FACE SCAN</button>
             <button onClick={() => setIsFounderHubOpen(true)} className="px-6 py-3 bg-[#5355f3] hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-xl text-xs transition-all shadow-xl shadow-indigo-600/10 active:scale-95">FOUNDER HUB</button>
             <button onClick={() => setIsAddStudentModalOpen(true)} className="px-6 py-3 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-xl text-xs active:scale-95">ADD NEW STUDENT</button>
          </div>
        </header>

        <nav className="flex overflow-x-auto no-scrollbar gap-8 border-b border-white/5 mb-12">
          {tabs.map(tab => (
            <button 
              key={tab} 
              onClick={() => setActiveTab(tab)} 
              className={`pb-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap border-b-2 ${activeTab === tab ? 'text-indigo-400 border-indigo-400' : 'text-gray-500 border-transparent hover:text-gray-300'}`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {renderTabContent()}
      </main>

      <Chatbot context={`Teacher ${user.name} dashboard context.`} userRole={UserRole.Teacher} />
      <Footer />
    </div>
  );
};

export default TeacherDashboard;
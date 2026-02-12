import React, { useState, useEffect, useCallback } from 'react';
import LoginScreen from './components/LoginScreen';
import SignupScreen from './components/SignupScreen';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ParentDashboard from './components/ParentDashboard';
import { BackgroundGradient } from './components/ui/BackgroundGradient';
import useLocalStorage from './hooks/useLocalStorage';
import { User, UserRole, Student, LearningPath, LeaveApplication, AttendanceRecord, Exam, ExamSubmission, LiveClass, ParentMeeting, Assignment, AssignmentStatus, SubjectProgress, Club, Event, EventRegistration, Notification, Skill, AppFeedback, IDCardRequest, StudentTask, SyncAction, FeeRecord, Complaint } from './types';
import { MOCK_USERS, MOCK_STUDENTS, MOCK_EXAMS, MOCK_LIVE_CLASSES, MOCK_CLUBS, MOCK_EVENTS, MOCK_NOTIFICATIONS } from './data/mockData';
import AttendanceWarningScreen from './components/AttendanceWarningScreen';
import useIdleTimer from './hooks/useIdleTimer';
import IdleTimeoutModal from './components/IdleTimeoutModal';
import PublicStudentProfile from './components/PublicStudentProfile';
import FeedbackForm from './components/FeedbackForm';

const IDLE_TIMEOUT_MS = 15 * 60 * 1000;
const IDLE_PROMPT_MS = 2 * 60 * 1000;

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useLocalStorage<User[]>('users-list', MOCK_USERS);
  const [students, setStudents] = useLocalStorage<Student[]>('students-list', MOCK_STUDENTS);
  const [leaveApplications, setLeaveApplications] = useLocalStorage<LeaveApplication[]>('leave-applications', []);
  const [exams, setExams] = useLocalStorage<Exam[]>('exams-list', MOCK_EXAMS);
  const [examSubmissions, setExamSubmissions] = useLocalStorage<ExamSubmission[]>('exam-submissions', []);
  const [liveClasses, setLiveClasses] = useLocalStorage<LiveClass[]>('live-classes', MOCK_LIVE_CLASSES);
  const [parentMeetings, setParentMeetings] = useLocalStorage<ParentMeeting[]>('parent-meetings', []);
  const [clubs, setClubs] = useLocalStorage<Club[]>('clubs-list', MOCK_CLUBS);
  const [events, setEvents] = useLocalStorage<Event[]>('events-list', MOCK_EVENTS);
  const [eventRegistrations, setEventRegistrations] = useLocalStorage<EventRegistration[]>('event-registrations', []);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('notifications-list', MOCK_NOTIFICATIONS);
  const [appFeedbacks, setAppFeedbacks] = useLocalStorage<AppFeedback[]>('app-feedback', []);
  const [studentTasks, setStudentTasks] = useLocalStorage<StudentTask[]>('student-tasks', []);
  
  // Theme state
  const [theme, setTheme] = useLocalStorage<'dark' | 'light'>('app-theme', 'dark');

  // Offline sync state
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncQueue, setSyncQueue] = useLocalStorage<SyncAction[]>('sync-queue', []);
  const [isSyncing, setIsSyncing] = useState(false);

  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isIdlePromptVisible, setIsIdlePromptVisible] = useState(false);
  const [publicProfileStudent, setPublicProfileStudent] = useState<Student | null>(null);
  const [isDataValidated, setIsDataValidated] = useState(false);

  const [isTakingExam, setIsTakingExam] = useState(false);
  const [isExamChatBlocked, setIsExamChatBlocked] = useState(false);

  // Connectivity Monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Theme effect
  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Auto-Sync Logic
  useEffect(() => {
    if (isOnline && syncQueue.length > 0 && !isSyncing) {
      processSyncQueue();
    }
  }, [isOnline, syncQueue]);

  const processSyncQueue = async () => {
    setIsSyncing(true);
    // Simulate network delay for the sync process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setSyncQueue([]);
    setIsSyncing(false);
    
    if (currentUser?.role === UserRole.Teacher) {
        handleAddNotification(currentUser.id, "Cloud Sync Complete: All offline updates are now live.", "system");
    }
  };

  const handleQueueOfflineAction = (action: Omit<SyncAction, 'id' | 'timestamp'>) => {
    const newAction: SyncAction = {
      ...action,
      id: `sync-${Date.now()}`,
      timestamp: Date.now()
    };
    setSyncQueue(prev => [...prev, newAction]);
  };

  useEffect(() => {
    let dataWasCorrupted = false;
    if (!Array.isArray(users)) { setUsers(MOCK_USERS); dataWasCorrupted = true; }
    if (!Array.isArray(students)) { setStudents(MOCK_STUDENTS); dataWasCorrupted = true; }
    if (dataWasCorrupted) setCurrentUser(null);
    
    const searchParams = new URLSearchParams(window.location.search);
    const studentIdParam = searchParams.get('studentId');
    if (studentIdParam) {
        const foundStudent = students.find(s => s.rollNumber === studentIdParam || s.id === studentIdParam);
        if (foundStudent) setPublicProfileStudent(foundStudent);
    }
    setIsDataValidated(true);
  }, [users, students, setCurrentUser, setUsers, setStudents]);

  const updateLastActive = useCallback((userId: string) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, lastActive: Date.now() } : u));
  }, [setUsers]);

  const handleLogout = useCallback(() => {
    setIsIdlePromptVisible(false);
    setCurrentUser(null);
    setIsTakingExam(false);
    setIsExamChatBlocked(false);
  }, [setCurrentUser]);

  const { reset: resetIdleTimer } = useIdleTimer({
    onIdle: handleLogout,
    onPrompt: () => setIsIdlePromptVisible(true),
    idleTime: IDLE_TIMEOUT_MS,
    promptTime: IDLE_PROMPT_MS,
    isEnabled: !!currentUser
  });

  const handleIDCardRequestUpdate = (studentId: string, request: IDCardRequest) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) return { ...s, idCardRequest: request };
      return s;
    }));
  };

  const handleAddNotification = (userId: string, message: string, type: Notification['type']) => {
    const newNotif: Notification = {
      id: `n-${Date.now()}`,
      userId,
      message,
      type,
      isRead: false,
      createdAt: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleNotifyAllStudents = (message: string, type: Notification['type'] = 'system') => {
    const newNotifications: Notification[] = students.map(s => ({
      id: `n-all-${s.id}-${Date.now()}`,
      userId: s.id,
      message,
      type,
      isRead: false,
      createdAt: Date.now()
    }));
    setNotifications(prev => [...newNotifications, ...prev]);
  };

  const handleLogin = (email: string, pass: string, faceVerified?: boolean) => {
    const user = users.find(u => u.email === email);
    if (user && user.password === pass) {
      if (!faceVerified && user.enableScanOnLogin) {
        setAuthError('Face verification required.');
        return;
      }
      setCurrentUser(user);
      updateLastActive(user.id);
      setAuthError(null);
    } else {
      setAuthError('Invalid email or password.');
    }
  };

  const handleResetCredentials = (oldEmail: string, newEmail: string, newPass: string, newFaceUrl?: string) => {
      const userIdx = users.findIndex(u => u.email === oldEmail);
      if (userIdx > -1) {
          const updatedUsers = [...users];
          updatedUsers[userIdx] = { 
            ...updatedUsers[userIdx], 
            email: newEmail, 
            password: newPass,
            registeredPhotoUrl: newFaceUrl || updatedUsers[userIdx].registeredPhotoUrl 
          };
          setUsers(updatedUsers);
          setAuthError('Success: Credentials and identity updated. Please log in.');
          return true;
      } else {
          setAuthError('Error: Registered email not found.');
          return false;
      }
  };

  const handleSignup = (details: any) => {
    if (users.find(u => u.email === details.email)) {
      setAuthError('This email is already registered.');
      return;
    }

    let linkedChildId = undefined;
    if (details.role === UserRole.Parent && details.childEmail) {
      const childUser = users.find(u => u.email === details.childEmail && u.role === UserRole.Student);
      if (!childUser) {
        setAuthError('No student found with that email address.');
        return;
      }
      linkedChildId = childUser.id;
    }

    const newUser: User = { 
        id: `user-${Date.now()}`, 
        ...details, 
        childId: linkedChildId,
        enableScanOnLogin: true,
        isHOD: details.email.includes('hod'),
        isStaffReviewer: details.email.includes('teacher'),
        lastActive: Date.now()
    };

    if (newUser.role === UserRole.Student) {
      setStudents([...students, { 
        id: newUser.id, 
        name: newUser.name, 
        rollNumber: `S${Math.floor(Math.random() * 900) + 100}`, 
        department: 'CS', 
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
      }]);
    }
    setUsers([...users, newUser]);
    setCurrentUser(newUser);
  };

  const handleUpdateFee = (studentId: string, feeRecord: FeeRecord) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const updatedFees = s.feeRecords.map(f => f.id === feeRecord.id ? feeRecord : f);
        // Find parent and notify
        const parent = users.find(u => u.childId === studentId);
        if (parent) {
          handleAddNotification(parent.id, `Fee registry updated for ward: "${feeRecord.category}" Status is now ${feeRecord.status}.`, 'system');
        }
        return { ...s, feeRecords: updatedFees };
      }
      return s;
    }));
  };

  const handleAddFee = (studentId: string, feeData: Omit<FeeRecord, 'id' | 'updatedAt'>) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const newFee: FeeRecord = { ...feeData, id: `fee-${Date.now()}`, updatedAt: Date.now() };
        // Find parent and notify
        const parent = users.find(u => u.childId === studentId);
        if (parent) {
          handleAddNotification(parent.id, `New institutional fee assigned: "${newFee.category}" for ₹${newFee.amount.toLocaleString()}.`, 'system');
        }
        return { ...s, feeRecords: [...s.feeRecords, newFee] };
      }
      return s;
    }));
  };

  const handleRaiseComplaint = (complaintData: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => {
    setStudents(prev => prev.map(s => {
      if (s.id === complaintData.studentId) {
        const newComplaint: Complaint = {
          ...complaintData,
          id: `comp-${Date.now()}`,
          createdAt: Date.now(),
          status: 'Pending'
        };
        return { ...s, complaints: [...(s.complaints || []), newComplaint] };
      }
      return s;
    }));
  };

  const handleResolveComplaint = (studentId: string, complaintId: string, comment: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const updatedComplaints = s.complaints.map(c => 
          c.id === complaintId ? { ...c, status: 'Resolved' as const, teacherComment: comment } : c
        );
        handleAddNotification(studentId, `Your institutional complaint regarding "${s.complaints.find(x => x.id === complaintId)?.issueType}" has been resolved by faculty.`, 'task');
        return { ...s, complaints: updatedComplaints };
      }
      return s;
    }));
  };

  const renderDashboard = () => {
    if (!currentUser) return null;
    if (publicProfileStudent) return <PublicStudentProfile student={publicProfileStudent} />;

    const commonProps = {
        user: currentUser,
        onLogout: handleLogout,
        onUpdateUser: (u: User) => {
            setUsers(users.map(x => x.id === u.id ? u : x));
            if (currentUser.id === u.id) setCurrentUser(u);
        },
        notifications: notifications.filter(n => n.userId === currentUser.id),
        onMarkNotificationRead: (id: string, read: boolean) => setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: read } : n)),
        onOpenFeedback: () => setIsFeedbackOpen(true),
        onIDCardRequestUpdate: handleIDCardRequestUpdate,
        onAddNotification: handleAddNotification
    };

    switch (currentUser.role) {
      case UserRole.Teacher:
        return (
          <TeacherDashboard 
            {...commonProps} 
            users={users}
            onSetUsers={setUsers}
            onDeleteUser={(id) => {
                setUsers(prev => prev.filter(u => u.id !== id));
                setStudents(prev => prev.filter(s => s.id !== id));
            }}
            students={students} 
            setStudents={setStudents} 
            leaveApplications={leaveApplications} 
            onUpdateLeaveStatus={(id, status) => setLeaveApplications(leaveApplications.map(a => a.id === id ? { ...a, status } : a))} 
            exams={exams} 
            examSubmissions={examSubmissions} 
            onSaveExam={(exam) => setExams(prev => {
              const exists = prev.some(e => e.id === exam.id);
              if (exists) {
                return prev.map(e => e.id === exam.id ? exam : e);
              }
              return [...prev, exam];
            })} 
            onDeleteExam={(id) => setExams(prev => prev.filter(e => e.id !== id))} 
            onDeleteSubmission={(id) => setExamSubmissions(prev => prev.filter(s => s.id !== id))} 
            liveClasses={liveClasses} 
            onScheduleClass={(c) => setLiveClasses(prev => [...prev, c])} 
            onDeleteClass={(id) => setLiveClasses(prev => prev.filter(c => c.id !== id))} 
            onUpdateClassStatus={(id, status) => setLiveClasses(prev => prev.map(c => c.id === id ? { ...c, status } : c))} 
            parentMeetings={parentMeetings}
            onScheduleParentMeeting={(m) => setParentMeetings(prev => [...prev, m])}
            onDeleteParentMeeting={(id) => setParentMeetings(prev => prev.filter(m => m.id !== id))}
            onUpdateParentMeetingStatus={(id, status) => setParentMeetings(prev => prev.map(m => m.id === id ? { ...m, status } : m))}
            onUpdateSyllabusCompletion={(id, sub, val) => setStudents(prev => prev.map(s => s.id === id ? { ...s, progress: s.progress.map(p => p.subjectName === sub ? { ...p, syllabusCompletion: val } : p) } : s))} 
            clubs={clubs} 
            events={events} 
            eventRegistrations={eventRegistrations} 
            onCreateEvent={(e) => setEvents(prev => [...prev, { ...e, id: `e-${Date.now()}` }])} 
            onDeleteEvent={(id) => setEvents(prev => prev.filter(e => e.id !== id))} 
            studentTasks={studentTasks}
            onAddStudentTask={(task) => setStudentTasks(prev => [...prev, task])}
            onDeleteStudentTask={(taskId) => setStudentTasks(prev => prev.filter(t => t.id !== taskId))}
            isOnline={isOnline}
            onQueueSync={handleQueueOfflineAction}
            isSyncing={isSyncing}
            onUpdateFee={handleUpdateFee}
            onAddFee={handleAddFee}
            onResolveComplaint={handleResolveComplaint}
            onNotifyAllStudents={handleNotifyAllStudents}
          />
        );
      case UserRole.Student:
        const studentData = students.find(s => s.id === currentUser.id);
        if (!studentData) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen text-white text-center p-6">
                    <p className="text-xl mb-4">Account record missing.</p>
                    <button onClick={handleLogout} className="px-6 py-2 bg-indigo-600 rounded-xl">Back to Login</button>
                </div>
            );
        }
        const present = studentData.attendance.filter(a => a.status === 'Present').length || 0;
        const total = studentData.attendance.length || 0;
        const perc = total > 0 ? (present / total) * 100 : 100;
        
        const isActuallyBlocked = studentData.isAccessBlocked || (perc < 75);
        const hasValidTempPass = studentData.temporaryAccessExpires && studentData.temporaryAccessExpires > Date.now();

        if (isActuallyBlocked && !hasValidTempPass) {
            return <AttendanceWarningScreen onLogout={handleLogout} />;
        }
        
        return (
          <StudentDashboard 
            {...commonProps} 
            isTakingExam={isTakingExam} 
            isExamChatBlocked={isExamChatBlocked} 
            studentData={studentData} 
            onPlanUpdate={(p) => setStudents(students.map(s => s.id === currentUser.id ? { ...s, learningPath: p } : s))} 
            leaveApplications={leaveApplications.filter(a => a.studentId === currentUser.id)} 
            onApplyForLeave={(a) => setLeaveApplications(prev => [...prev, { ...a, id: `l-${Date.now()}`, status: 'Pending', applicationDate: new Date().toISOString() }])} 
            exams={exams} 
            examSubmissions={examSubmissions.filter(s => s.studentId === currentUser.id)} 
            onSubmitExam={(s) => { 
              const exam = exams.find(e => e.id === s.examId);
              let score = 0;
              if (exam && exam.questions.length > 0) {
                const correctAnswers = exam.questions.filter(q => s.answers[q.id] === q.correctAnswer).length;
                score = Math.round((correctAnswers / exam.questions.length) * 100);
              }
              const newSubmission: ExamSubmission = { ...s, id: `sub-${Date.now()}`, studentName: currentUser.name, score };
              setExamSubmissions(prev => [...prev, newSubmission]); 
              setIsTakingExam(false);
              if (s.status === 'Blocked') setIsExamChatBlocked(true);
            }} 
            liveClasses={liveClasses} 
            parentMeetings={parentMeetings.filter(m => m.studentId === currentUser.id)}
            onSelfMarkAttendance={(id, c) => setStudents(students.map(s => s.id === id ? { ...s, attendance: [...s.attendance, { date: new Date().toISOString().split('T')[0], subject: c.subject, teacherName: c.teacherName, timestamp: new Date().toLocaleTimeString(), status: 'Present' }] } : s))} 
            onAddAssignment={(id, sub, ass) => setStudents(students.map(s => s.id === id ? { ...s, progress: s.progress.map(p => p.subjectName === sub ? { ...p, assignments: [...p.assignments, { ...ass, id: `a-${Date.now()}` }] } : p) } : s))} 
            onUpdateAssignment={(id, sub, ass) => setStudents(students.map(s => s.id === id ? { ...s, progress: s.progress.map(p => p.subjectName === sub ? { ...p, assignments: p.assignments.map(a => a.id === ass.id ? ass : a) } : p) } : s))} 
            onDeleteAssignment={(id, sub, aid) => setStudents(students.map(s => s.id === id ? { ...s, progress: s.progress.map(p => p.subjectName === sub ? { ...p, assignments: p.assignments.filter(a => a.id !== aid) } : p) } : s))} 
            clubs={clubs} 
            events={events} 
            eventRegistrations={eventRegistrations.filter(r => r.studentId === currentUser.id)} 
            onRegisterForEvent={(event: Event) => setEventRegistrations(prev => [...prev, { eventId: event.id, studentId: currentUser.id, studentName: currentUser.name, registeredAt: Date.now() }])} 
            onAddSkill={(id, sk) => setStudents(students.map(s => s.id === id ? { ...s, skills: [...s.skills, { ...sk, id: `sk-${Date.now()}` }] } : s))} 
            onUpdateSkill={(id, sk) => setStudents(students.map(s => s.id === id ? { ...s, skills: s.skills.map(x => x.id === sk.id ? sk : x) } : s))} 
            onDeleteSkill={(id, sid) => setStudents(students.map(s => s.id === id ? { ...s, skills: s.skills.filter(x => x.id !== sid) } : s))} 
            studentTasks={studentTasks.filter(t => t.studentId === currentUser.id || t.studentId === 'all')}
            onUpdateStudentTaskStatus={(taskId, status) => setStudentTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t))}
            onRaiseComplaint={handleRaiseComplaint}
          />
        );
      case UserRole.Parent:
        const childData = students.find(s => s.id === currentUser.childId);
        if (!childData) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen text-white text-center p-6">
                    <p className="text-xl mb-4">Child account record missing.</p>
                    <button onClick={handleLogout} className="px-6 py-2 bg-indigo-600 rounded-xl">Back to Login</button>
                </div>
            );
        }
        return <ParentDashboard {...commonProps} childData={childData} parentMeetings={parentMeetings.filter(m => m.studentId === childData.id)} exams={exams} examSubmissions={examSubmissions} />;
      default: return null;
    }
  };

  if (!isDataValidated) return null;

  return (
    <div className={`text-gray-100 min-h-screen transition-colors duration-300 ${theme === 'light' ? 'bg-white text-slate-900' : 'bg-gray-900'}`}>
       <div className="fixed top-4 right-4 z-[1000]">
          <button 
            onClick={toggleTheme}
            className="p-3 bg-[#5355f3] hover:bg-[#4345d9] text-white rounded-full shadow-2xl transition-all active:scale-95 flex items-center justify-center"
            title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === 'dark' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            )}
          </button>
       </div>

       <IdleTimeoutModal isOpen={isIdlePromptVisible} onClose={() => setIsIdlePromptVisible(false)} onLogout={handleLogout} countdownTime={IDLE_PROMPT_MS} />
       <BackgroundGradient>
        {currentUser ? renderDashboard() : isLoginView ? (
          <LoginScreen onLogin={handleLogin} onSwitchToSignup={() => setIsLoginView(false)} onProviderLogin={() => {}} onResetCredentials={handleResetCredentials} error={authError} onClearError={() => setAuthError(null)} users={users} />
        ) : (
          <SignupScreen onSignup={handleSignup} onSwitchToLogin={() => setIsLoginView(true)} onSocialLogin={() => {}} error={authError} />
        )}
      </BackgroundGradient>
      {isFeedbackOpen && currentUser && <FeedbackForm user={currentUser} onClose={() => setIsFeedbackOpen(false)} onSubmit={(r, c, com) => setAppFeedbacks(prev => [...prev, { id: `fb-${Date.now()}`, userId: currentUser.id, userName: currentUser.name, rating: r, category: c, comment: com, timestamp: Date.now() }])} />}
    </div>
  );
};

export default App;
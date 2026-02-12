import React, { useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { User, Student, LeaveApplication, UserRole, Notification, AdminTask, AdminMeeting, IDCardRequestStatus, IDCardRequest, IDCardSignature } from '../types';
import Header from './Header';
import Footer from './Footer';
import AnimatedElement from './AnimatedElement';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
  users: User[];
  students: Student[];
  leaveApplications: LeaveApplication[];
  onOpenSettings: () => void;
  onUpdateUser: (user: User) => void;
  notifications: Notification[];
  onMarkNotificationRead: (notificationId: string, isRead: boolean) => void;
  onOpenFeedback: () => void;
  adminTasks: AdminTask[];
  onAssignTask: (task: Omit<AdminTask, 'id' | 'createdAt'>) => void;
  onUpdateTaskStatus: (taskId: string, status: AdminTask['status']) => void;
  adminMeetings: AdminMeeting[];
  onLogMeeting: (meeting: Omit<AdminMeeting, 'id' | 'timestamp'>) => void;
  onIDCardRequestUpdate?: (studentId: string, request: IDCardRequest) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  user, onLogout, users, students, leaveApplications, onOpenSettings, 
  notifications, onMarkNotificationRead, onOpenFeedback, adminTasks, 
  onAssignTask, adminMeetings, onIDCardRequestUpdate 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'analytics' | 'compliance' | 'tasks' | 'meetings' | 'students'>('analytics');

  const stats = useMemo(() => ({
    totalStudents: students.length,
    totalFaculty: users.filter(u => u.role === UserRole.Teacher).length,
    pendingAuth: leaveApplications.filter(l => l.status === 'Pending').length,
    activeMissions: adminTasks.filter(t => t.status !== 'Completed').length,
  }), [users, students, leaveApplications, adminTasks]);

  const complianceQueue = useMemo(() => {
    return students.filter(s => s.idCardRequest?.status === IDCardRequestStatus.Step3_CCApproval);
  }, [students]);

  const handleComplianceApproval = (studentId: string, request: IDCardRequest, approve: boolean) => {
      const signature: IDCardSignature = {
          roleName: 'Compliance Committee (CC)',
          signedBy: user.name,
          timestamp: Date.now()
      };
      
      onIDCardRequestUpdate?.(studentId, {
          ...request,
          status: approve ? IDCardRequestStatus.Approved : IDCardRequestStatus.Rejected,
          signatures: approve ? [...request.signatures, signature] : request.signatures
      });
  };

  const chartData = useMemo(() => {
    return stats.totalStudents > 0 ? [{name: 'Efficacy', Score: 85}] : [{name: 'Efficacy', Score: 0}];
  }, [stats.totalStudents]);

  return (
    <div className="min-h-screen bg-slate-950">
      <Header user={user} onLogout={onLogout} onOpenSettings={onOpenSettings} notifications={notifications} onMarkNotificationRead={onMarkNotificationRead} onOpenFeedback={onOpenFeedback} />
      
      <main className="container mx-auto px-6 py-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight uppercase italic">Admin Command Center</h1>
            <p className="text-indigo-400 text-sm font-medium tracking-widest">System Administrator: {user.name}</p>
          </div>
        </header>

        <nav className="flex gap-6 border-b border-slate-800 mb-8 overflow-x-auto no-scrollbar">
            {(['analytics', 'compliance', 'tasks', 'meetings', 'students'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveSubTab(tab)} className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all whitespace-nowrap ${activeSubTab === tab ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}>
                    {tab} {tab === 'compliance' && complianceQueue.length > 0 && <span className="ml-2 bg-red-600 text-white px-2 rounded-full text-[10px]">{complianceQueue.length}</span>}
                </button>
            ))}
        </nav>

        {activeSubTab === 'compliance' && (
            <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                <h2 className="text-xl font-bold mb-6 text-rose-500 uppercase tracking-widest">ID Card Compliance Review (Tier 3)</h2>
                <div className="space-y-4">
                    {complianceQueue.length > 0 ? complianceQueue.map(s => (
                        <div key={s.id} className="p-6 bg-gray-900 rounded-2xl border border-gray-700 flex justify-between items-center">
                            <div>
                                <p className="text-lg font-black text-white uppercase">{s.name}</p>
                                <p className="text-xs text-rose-500 font-bold uppercase tracking-widest">{s.rollNumber} • {s.department}</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => handleComplianceApproval(s.id, s.idCardRequest!, false)} className="px-6 py-2 bg-red-600/20 text-red-400 font-bold rounded-xl border border-red-500/20 hover:bg-red-600 hover:text-white transition-all">Deny Access</button>
                                <button onClick={() => handleComplianceApproval(s.id, s.idCardRequest!, true)} className="px-6 py-2 bg-rose-600 text-white font-bold rounded-xl hover:bg-rose-500 shadow-xl shadow-rose-600/20">Final CC Signature</button>
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-20 text-gray-500">
                            <p className="text-3xl mb-4">🛡️</p>
                            <p className="font-bold uppercase tracking-widest">No requests have reached final compliance review.</p>
                        </div>
                    )}
                </div>
            </div>
        )}

        {activeSubTab === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AnimatedElement className="glass-card p-6 rounded-2xl">
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-6">Faculty Performance</h3>
                    <div className="h-[250px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={100}>
                            <BarChart data={chartData}>
                                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', fontSize: '12px'}} />
                                <Bar dataKey="Score" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </AnimatedElement>
            </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
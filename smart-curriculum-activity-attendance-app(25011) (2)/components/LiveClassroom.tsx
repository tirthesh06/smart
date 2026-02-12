
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Student, LiveClass, User } from '../types';
import StudentVideoFeed from './StudentVideoFeed';
import Modal from './Modal';
import ScheduleClassForm from './ScheduleClassForm';

interface LiveClassroomProps {
  students: Student[];
  liveClasses: LiveClass[];
  onScheduleClass: (newClass: LiveClass) => void;
  onDeleteClass: (classId: string) => void;
  user: User;
  onUpdateClassStatus: (classId: string, status: 'Live' | 'Completed') => void;
}

const LiveClassroom: React.FC<LiveClassroomProps> = ({ students, liveClasses, onScheduleClass, onDeleteClass, user, onUpdateClassStatus }) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [activeClass, setActiveClass] = useState<LiveClass | null>(null);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [alerts, setAlerts] = useState<{ studentName: string; message: string; timestamp: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  // For the demo, we'll only monitor a subset of students to not overload the browser/API
  const monitoredStudents = students.slice(0, 4); 

  useEffect(() => {
    if (!activeClass) return;

    let stream: MediaStream;
    const setupCamera = async () => {
      try {
        setError(null);
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setMediaStream(stream);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        let message = "Could not access camera and microphone. Please check permissions.";
        if (err instanceof DOMException) {
             if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
                message = "Access denied. Please enable camera/microphone permissions.";
            } else if (err.name === "NotFoundError") {
                message = "No camera or microphone found.";
            }
        }
        setError(message);
      }
    };

    setupCamera();

    return () => {
      if (stream) stream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    };
  }, [activeClass]);

  useEffect(() => {
    const interval = setInterval(() => {
        const now = Date.now();
        liveClasses.forEach(liveClass => {
            const endTime = liveClass.scheduledTime + liveClass.durationMinutes * 60000;
            if (liveClass.status === 'Live' && now > endTime) {
                onUpdateClassStatus(liveClass.id, 'Completed');
            }
        });
    }, 30 * 1000);

    return () => clearInterval(interval);
  }, [liveClasses, onUpdateClassStatus]);

  const handleAlert = useCallback((studentName: string, message: string) => {
    const newAlert = {
      studentName,
      message,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  const handleStartMonitoring = (liveClass: LiveClass) => {
    setActiveClass(liveClass);
    setIsMonitoring(true);
    setAlerts([]);
  };
  
  const handleStopMonitoring = () => {
    setActiveClass(null);
    setIsMonitoring(false);
  };

  const sortedLiveClasses = useMemo(() => {
    return [...liveClasses].sort((a,b) => b.scheduledTime - a.scheduledTime);
  }, [liveClasses]);

  const handleDelete = useCallback((classId: string, topic: string) => {
    if (window.confirm(`Are you sure you want to delete the class "${topic}"?`)) {
        onDeleteClass(classId);
    }
  }, [onDeleteClass]);

  if (activeClass) {
    if (error) {
        return (
            <div className="bg-red-900/50 text-red-300 p-6 rounded-xl border border-red-500/50 text-center">
                <h3 className="text-xl font-bold mb-2">Media Error</h3>
                <p>{error}</p>
                <button onClick={handleStopMonitoring} className="mt-4 px-4 py-2 bg-gray-600 rounded-lg hover:bg-gray-700 text-white font-bold uppercase tracking-widest text-xs">Back to List</button>
            </div>
        );
    }
    return (
        <div className="flex flex-col lg:flex-row gap-4 h-[600px]">
            <div className="flex-1 bg-gray-900/50 p-4 rounded-xl border border-gray-700 flex flex-col">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                {monitoredStudents.map(student => (
                    <StudentVideoFeed 
                        key={student.id} 
                        student={student} 
                        mediaStream={mediaStream}
                        isMonitoring={isMonitoring}
                        onAlert={handleAlert}
                    />
                ))}
                </div>
                <div className="mt-4 p-2 bg-gray-900 rounded-lg flex justify-center items-center gap-4">
                <button onClick={handleStopMonitoring} className="px-10 py-3 rounded-xl font-black text-white transition-all text-xs bg-rose-600 hover:bg-rose-700 uppercase tracking-widest">
                        End Monitoring Session
                    </button>
                </div>
            </div>
            <aside className="w-full lg:w-72 bg-gray-800/50 p-6 rounded-xl border border-gray-700 flex flex-col">
                <h3 className="text-sm font-black text-indigo-400 border-b border-gray-600/50 pb-4 mb-4 uppercase tracking-widest">Engagement Alerts</h3>
                <div className="overflow-y-auto flex-1 no-scrollbar">
                {alerts.length > 0 ? (
                    <ul className="space-y-3">
                    {alerts.map((alert, index) => (
                        <li key={index} className="text-xs p-4 bg-black/30 rounded-xl border border-white/5">
                        <div className="flex justify-between items-center mb-1">
                            <span className="font-black text-amber-400 uppercase">{alert.studentName}</span>
                            <span className="text-[10px] text-gray-500 font-bold">{alert.timestamp}</span>
                        </div>
                        <p className="text-gray-300 font-medium">{alert.message}</p>
                        </li>
                    ))}
                    </ul>
                ) : (
                    <div className="flex items-center justify-center h-full text-center text-gray-500">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] italic">No active triggers detected.</p>
                    </div>
                )}
                </div>
            </aside>
        </div>
    );
  }

  return (
    <>
      {isScheduleModalOpen && (
        <Modal title="Schedule New Institutional Session" onClose={() => setIsScheduleModalOpen(false)}>
            <ScheduleClassForm user={user} onSchedule={(newClass) => { onScheduleClass(newClass); setIsScheduleModalOpen(false); }} onClose={() => setIsScheduleModalOpen(false)} />
        </Modal>
      )}
      <div className="bg-[#111827] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[400px]">
        <div className="flex flex-wrap justify-between items-center gap-6 mb-12">
            <h2 className="text-2xl font-black text-indigo-400 uppercase italic tracking-tight">Live Class Management</h2>
            <button 
                onClick={() => setIsScheduleModalOpen(true)} 
                className="px-8 py-3.5 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/20 text-xs active:scale-95"
            >
                + Schedule New Class
            </button>
        </div>

         <div className="space-y-6">
            {sortedLiveClasses.length > 0 ? sortedLiveClasses.map(liveClass => {
                const startTime = new Date(liveClass.scheduledTime);
                const isPast = liveClass.status === 'Completed';
                return (
                    <div key={liveClass.id} className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 ${isPast ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-900/70 border-white/5 hover:border-indigo-500/30'}`}>
                        <div>
                            <h3 className={`font-black text-xl uppercase italic tracking-tight ${isPast ? 'text-gray-600' : 'text-white'}`}>{liveClass.topic}</h3>
                            <div className="flex gap-4 mt-2">
                                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">{liveClass.subject}</p>
                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{startTime.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                            </div>
                        </div>
                        <div className="flex gap-3 flex-wrap items-center">
                            {liveClass.status === 'Scheduled' && (
                                <button onClick={() => onUpdateClassStatus(liveClass.id, 'Live')} className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
                                    Start Session
                                </button>
                            )}
                            {liveClass.status === 'Live' && (
                                <>
                                    <a href={liveClass.meetLink} target="_blank" rel="noopener noreferrer" className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-white rounded-xl bg-emerald-600 hover:bg-emerald-500 animate-pulse transition-all">
                                        Join Feed
                                    </a>
                                    <button onClick={() => handleStartMonitoring(liveClass)} className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 shadow-xl transition-all">
                                        AI Monitoring
                                    </button>
                                </>
                            )}
                             {liveClass.status === 'Completed' && (
                                <span className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-500 bg-gray-800 rounded-xl border border-white/5">
                                    Session Ended
                                </span>
                            )}
                            {liveClass.status !== 'Live' && (
                                <button
                                    onClick={() => handleDelete(liveClass.id, liveClass.topic)}
                                    className="p-3 text-gray-600 hover:text-rose-500 transition-colors"
                                    aria-label={`Delete class ${liveClass.topic}`}
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            )}
                        </div>
                    </div>
                );
            }) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-gray-600 font-black uppercase tracking-[0.3em] text-sm italic">
                        No live classes scheduled. Click “Schedule New Class” to get started.
                    </p>
                </div>
            )}
         </div>
      </div>
    </>
  );
};

export default LiveClassroom;

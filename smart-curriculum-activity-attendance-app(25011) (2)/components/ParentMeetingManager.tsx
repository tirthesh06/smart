
import React, { useState, useMemo } from 'react';
import { User, Student, ParentMeeting } from '../types';
import Modal from './Modal';
import ScheduleMeetingForm from './ScheduleMeetingForm';

interface ParentMeetingManagerProps {
  user: User;
  students: Student[];
  parentMeetings: ParentMeeting[];
  onScheduleMeeting: (meeting: ParentMeeting) => void;
  onDeleteMeeting: (id: string) => void;
  onUpdateMeetingStatus: (id: string, status: 'Live' | 'Completed') => void;
}

const ParentMeetingManager: React.FC<ParentMeetingManagerProps> = ({ 
  user, students, parentMeetings, onScheduleMeeting, onDeleteMeeting, onUpdateMeetingStatus 
}) => {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  const sortedMeetings = useMemo(() => {
    return [...parentMeetings].sort((a, b) => b.scheduledTime - a.scheduledTime);
  }, [parentMeetings]);

  const handleDelete = (id: string, topic: string) => {
    if (window.confirm(`Permanently remove meeting: "${topic}" from registry?`)) {
      onDeleteMeeting(id);
    }
  };

  return (
    <>
      {isScheduleModalOpen && (
        <Modal title="Institutional Parent Registry - New Meeting" onClose={() => setIsScheduleModalOpen(false)}>
            <ScheduleMeetingForm 
              user={user} 
              students={students} 
              onSchedule={(newMeeting) => { 
                onScheduleMeeting(newMeeting); 
                setIsScheduleModalOpen(false); 
              }} 
              onClose={() => setIsScheduleModalOpen(false)} 
            />
        </Modal>
      )}

      <div className="bg-[#111827] p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-2xl min-h-[400px]">
        <div className="flex flex-wrap justify-between items-center gap-6 mb-12">
            <h2 className="text-2xl font-black text-indigo-400 uppercase italic tracking-tight">Institutional Parent Registry</h2>
            <button 
                onClick={() => setIsScheduleModalOpen(true)} 
                className="px-8 py-3.5 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-indigo-600/20 text-xs active:scale-95"
            >
                + Schedule Parent Meeting
            </button>
        </div>

         <div className="space-y-6">
            {sortedMeetings.length > 0 ? sortedMeetings.map(meeting => {
                const startTime = new Date(meeting.scheduledTime);
                const now = Date.now();
                const isOngoing = now >= meeting.scheduledTime && now <= meeting.scheduledTime + (meeting.durationMinutes * 60000);
                const isPast = meeting.status === 'Completed' || (now > meeting.scheduledTime + (meeting.durationMinutes * 60000));
                
                return (
                    <div key={meeting.id} className={`p-6 rounded-2xl border transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 ${isPast ? 'bg-gray-900/40 border-gray-800' : 'bg-gray-900/70 border-white/5 hover:border-indigo-500/30'}`}>
                        <div>
                            <h3 className={`font-black text-xl uppercase italic tracking-tight ${isPast ? 'text-gray-600' : 'text-white'}`}>{meeting.topic}</h3>
                            <div className="flex flex-wrap gap-4 mt-2">
                                <p className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">Student: {meeting.studentName}</p>
                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{startTime.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                <p className="text-[10px] text-gray-600 font-black uppercase tracking-widest">Duration: {meeting.durationMinutes}m</p>
                            </div>
                        </div>
                        <div className="flex gap-3 flex-wrap items-center">
                            {!isPast && meeting.status === 'Scheduled' && !isOngoing && (
                                <span className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-500 bg-gray-800 rounded-xl border border-white/5">
                                    Upcoming
                                </span>
                            )}
                            
                            {isOngoing && meeting.status !== 'Completed' && (
                                <a href={meeting.meetLink} target="_blank" rel="noopener noreferrer" className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-white rounded-xl bg-emerald-600 hover:bg-emerald-500 animate-pulse transition-all shadow-xl shadow-emerald-600/20">
                                    Join Meeting
                                </a>
                            )}

                            {isPast && (
                                <span className="px-6 py-2.5 text-[10px] font-black uppercase tracking-widest text-gray-600 bg-gray-900 rounded-xl border border-white/5">
                                    Concluded
                                </span>
                            )}

                            <button
                                onClick={() => handleDelete(meeting.id, meeting.topic)}
                                className="p-3 text-gray-600 hover:text-rose-500 transition-colors"
                                aria-label={`Delete meeting ${meeting.topic}`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>
                    </div>
                );
            }) : (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <p className="text-gray-600 font-black uppercase tracking-[0.3em] text-sm italic">
                        No consultancy sessions logged. Click “Schedule Parent Meeting” to initiate.
                    </p>
                </div>
            )}
         </div>
      </div>
    </>
  );
};

export default ParentMeetingManager;

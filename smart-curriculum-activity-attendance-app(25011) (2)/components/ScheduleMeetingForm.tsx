
import React, { useState } from 'react';
import { User, Student, ParentMeeting } from '../types';

interface ScheduleMeetingFormProps {
  user: User;
  students: Student[];
  onSchedule: (meeting: ParentMeeting) => void;
  onClose: () => void;
}

const ScheduleMeetingForm: React.FC<ScheduleMeetingFormProps> = ({ user, students, onSchedule, onClose }) => {
  const [topic, setTopic] = useState('Academic Progress Review');
  const [studentId, setStudentId] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duration, setDuration] = useState(30);
  const [error, setError] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !studentId || !date || !time || duration <= 0) {
        setError('Complete all registry requirements.');
        return;
    }

    const scheduledTime = new Date(`${date}T${time}`).getTime();
    if (isNaN(scheduledTime)) {
        setError('Invalid chronological data.');
        return;
    }
    
    // Safety check: Don't allow scheduling far in the past
    if (scheduledTime < Date.now() - 3600000) {
        setError('Cannot schedule sessions for past intervals.');
        return;
    }

    const student = students.find(s => s.id === studentId);
    if (!student) {
        setError('Student entity not found in registry.');
        return;
    }

    const newMeeting: ParentMeeting = {
      id: `meet-${Date.now()}`,
      topic,
      studentId: student.id,
      studentName: student.name,
      scheduledTime,
      durationMinutes: duration,
      meetLink: `https://meet.google.com/pnt-${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'Scheduled',
    };
    
    onSchedule(newMeeting);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 space-y-6">
      {error && <div className="p-4 bg-red-900/30 border border-red-500/30 text-red-400 rounded-xl text-[10px] font-black uppercase tracking-widest text-center animate-shake">{error}</div>}
      
      <div>
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Meeting Objective</label>
        <input 
          type="text" 
          value={topic} 
          onChange={e => setTopic(e.target.value)} 
          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
          placeholder="e.g., Performance Review"
          required 
          autoFocus 
        />
      </div>

      <div>
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Select Student Node</label>
        <select 
          value={studentId} 
          onChange={e => setStudentId(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 appearance-none"
          required
        >
          <option value="">Choose Registry ID...</option>
          {students.map(s => (
            <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Scheduled Date</label>
          <input 
            type="date" 
            value={date} 
            onChange={e => setDate(e.target.value)} 
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" 
            required 
          />
        </div>
         <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Start Time</label>
          <input 
            type="time" 
            value={time} 
            onChange={e => setTime(e.target.value)} 
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" 
            required 
          />
        </div>
      </div>
      
       <div>
          <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Duration (Interval Minutes)</label>
          <input 
            type="number" 
            value={duration} 
            onChange={e => setDuration(Number(e.target.value))} 
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
            min="5" 
            max="120"
            required 
          />
        </div>
      
      <div className="flex gap-4 pt-6 border-t border-white/5">
        <button 
          type="button" 
          onClick={onClose} 
          className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all"
        >
          Cancel
        </button>
        <button 
          type="submit" 
          className="flex-1 py-4 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all shadow-xl shadow-indigo-600/20"
        >
          Publish to Registry
        </button>
      </div>
    </form>
  )
};

export default ScheduleMeetingForm;

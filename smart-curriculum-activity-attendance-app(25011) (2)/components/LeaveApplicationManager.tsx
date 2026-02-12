
import React, { useState, useMemo } from 'react';
import { Student, LeaveApplication } from '../types';

interface LeaveApplicationManagerProps {
  student: Student;
  applications: LeaveApplication[];
  onApplyForLeave: (applicationData: Omit<LeaveApplication, 'id' | 'status' | 'applicationDate'>) => void;
}

const LeaveApplicationManager: React.FC<LeaveApplicationManagerProps> = ({ student, applications, onApplyForLeave }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    documentUrl: '',
  });
  const [error, setError] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('No file chosen');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setFormData({ ...formData, documentUrl: loadEvent.target?.result as string });
      };
      reader.readAsDataURL(file);
    } else {
      setSelectedFileName('No file chosen');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason.trim()) {
      setError('Start date, end date, and reason are required.');
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
        setError('Start date cannot be after the end date.');
        return;
    }

    onApplyForLeave({
      studentId: student.id,
      studentName: student.name,
      studentRollNumber: student.rollNumber,
      ...formData
    });
    
    setIsModalOpen(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 4000);
  };
  
  const getStatusChipClass = (status: LeaveApplication['status']) => {
    switch (status) {
      case 'Approved': return 'bg-green-600/50 text-green-200';
      case 'Rejected': return 'bg-red-600/50 text-red-200';
      case 'Pending': return 'bg-yellow-600/50 text-yellow-200';
      default: return 'bg-gray-600/50 text-gray-200';
    }
  };
  
  const sortedApplications = useMemo(() => {
    return [...applications].sort((a, b) => new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime());
  }, [applications]);

  return (
    <>
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
          <div className="bg-[#1e293b] rounded-2xl w-full max-w-2xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="px-8 py-6 flex justify-between items-center border-b border-white/5">
              <h2 className="text-2xl font-black text-white tracking-tight">Apply for Leave</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2">Start Date</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="startDate" 
                      value={formData.startDate} 
                      onChange={handleInputChange} 
                      required 
                      className="w-full px-5 py-3.5 bg-[#0f172a] border border-[#334155] rounded-xl text-white outline-none focus:border-indigo-500 transition-all font-medium appearance-none" 
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                         <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-300 mb-2">End Date</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      name="endDate" 
                      value={formData.endDate} 
                      onChange={handleInputChange} 
                      required 
                      className="w-full px-5 py-3.5 bg-[#0f172a] border border-[#334155] rounded-xl text-white outline-none focus:border-indigo-500 transition-all font-medium appearance-none" 
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none opacity-40">
                         <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Reason for Leave</label>
                <textarea 
                  name="reason" 
                  value={formData.reason} 
                  onChange={handleInputChange} 
                  rows={4} 
                  required 
                  className="w-full px-5 py-4 bg-[#0f172a] border border-[#334155] rounded-xl text-white outline-none focus:border-indigo-500 transition-all font-medium resize-none placeholder:text-gray-600" 
                  placeholder="e.g., Family function, medical appointment..."
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-300 mb-2">Supporting Document (Optional)</label>
                <div className="flex items-center gap-4">
                  <label className="px-5 py-2.5 bg-[#5355f3] hover:bg-[#4345d9] text-white text-xs font-black rounded-full cursor-pointer transition-all active:scale-95 shadow-lg shadow-indigo-600/10">
                    Choose file
                    <input type="file" onChange={handleFileChange} accept="image/*,.pdf" className="hidden" />
                  </label>
                  <span className="text-gray-500 text-sm font-medium">{selectedFileName}</span>
                </div>
              </div>

              {error && <p className="text-sm text-rose-500 font-bold text-center">{error}</p>}

              <div className="flex justify-end gap-4 pt-6">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="px-8 py-3 bg-[#4b5563] hover:bg-[#374151] text-white font-bold rounded-xl text-sm transition-all active:scale-95"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-8 py-3 bg-[#10b981] hover:bg-[#059669] text-white font-bold rounded-xl text-sm transition-all active:scale-95 shadow-xl shadow-emerald-600/20"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-[#111827] p-10 rounded-[2rem] border border-white/5 shadow-2xl min-h-[400px] relative">
        {showSuccess && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-50 px-10 py-3 bg-[#10b981] text-white font-black uppercase tracking-widest text-xs rounded-full shadow-2xl animate-fade-in-up">
                Application Submitted Successfully!
            </div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-4 mb-12">
          <h2 className="text-indigo-400 text-2xl font-black italic tracking-tight">My Leave Applications</h2>
          <button 
            onClick={() => { setIsModalOpen(true); setError(''); setFormData({startDate: '', endDate: '', reason: '', documentUrl: ''}); setSelectedFileName('No file chosen'); }} 
            className="px-8 py-3.5 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black rounded-xl transition-all shadow-xl shadow-indigo-600/20 text-sm active:scale-95"
          >
            + Apply for New Leave
          </button>
        </div>
        
        {sortedApplications.length > 0 ? (
          <div className="space-y-6">
            {sortedApplications.map(app => (
              <div key={app.id} className="p-6 bg-[#1e293b]/40 rounded-2xl border border-white/5 flex flex-col gap-4">
                <div className="flex flex-wrap justify-between items-start gap-4">
                    <div>
                        <p className="font-black text-white uppercase italic text-lg tracking-tight">
                            Leave: {new Date(app.startDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })} to {new Date(app.endDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Status Registry Update: {new Date(app.applicationDate).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg ${getStatusChipClass(app.status)}`}>
                        {app.status}
                    </span>
                </div>
                 <div className="p-4 bg-black/20 rounded-xl border border-white/5">
                    <p className="text-xs text-gray-400 leading-relaxed font-medium"><strong className="text-indigo-400 uppercase text-[10px] tracking-widest mr-2">Reason:</strong> {app.reason}</p>
                 </div>
                 {app.documentUrl && (
                     <a href={app.documentUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                        View Verification Attachment
                     </a>
                 )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24">
            <p className="text-gray-500 font-bold tracking-widest text-sm text-center">You have not submitted any leave applications yet.</p>
          </div>
        )}
      </div>
    </>
  );
};

export default LeaveApplicationManager;

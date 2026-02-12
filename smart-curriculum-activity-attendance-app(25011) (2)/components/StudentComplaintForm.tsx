
import React, { useState } from 'react';
import { Student, Complaint } from '../types';

interface StudentComplaintFormProps {
  student: Student;
  onRaiseComplaint: (complaint: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => void;
}

const StudentComplaintForm: React.FC<StudentComplaintFormProps> = ({ student, onRaiseComplaint }) => {
  const [formData, setFormData] = useState({
    issueType: 'General' as 'Academic' | 'Fees' | 'General',
    description: '',
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRaiseComplaint({
      studentId: student.id,
      studentName: student.name,
      rollNumber: student.rollNumber,
      issueType: formData.issueType,
      description: formData.description,
    });
    setFormData({ issueType: 'General', description: '' });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
          <div>
            <h2 className="text-indigo-400 text-2xl font-black uppercase italic tracking-tight">Support & Institutional Helpdesk</h2>
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Submit a trace for administrative review.</p>
          </div>
          {showSuccess && (
            <div className="px-6 py-2 bg-emerald-600/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-[10px] font-black uppercase animate-fade-in-up">
                Complaint Traced into Registry ✓
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="max-w-md">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Inquiry Category</label>
            <div className="grid grid-cols-3 gap-3">
              {(['Academic', 'Fees', 'General'] as const).map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({...formData, issueType: type})}
                  className={`py-3 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all border ${
                    formData.issueType === type 
                    ? 'bg-indigo-600 text-white border-transparent shadow-lg shadow-indigo-600/20' 
                    : 'bg-black/20 text-gray-500 border-white/5 hover:border-white/20'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Description of Issue</label>
            <textarea 
              required
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full bg-[#0b1120] border border-white/5 rounded-[1.5rem] p-6 text-white text-sm outline-none focus:border-indigo-500 resize-none min-h-[150px] font-medium"
              placeholder="Provide clear details for faculty review..."
            />
          </div>

          <button 
            type="submit"
            className="px-10 py-4 bg-[#5355f3] hover:bg-[#4345d9] text-white font-black uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all text-xs"
          >
            Authorize Complaint Registry
          </button>
        </form>
      </div>

      {/* History */}
      <div className="bg-[#111827] p-10 rounded-[2.5rem] border border-white/5 shadow-2xl">
        <h3 className="text-white font-black text-xl uppercase italic tracking-tight mb-8">Recent Inquiry Trace</h3>
        <div className="space-y-6">
          {(student.complaints || []).length > 0 ? [...student.complaints].reverse().map(c => (
            <div key={c.id} className="p-6 bg-black/20 rounded-2xl border border-white/5 flex flex-col sm:flex-row justify-between gap-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                   <span className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                    c.issueType === 'Fees' ? 'text-amber-400 border-amber-500/20' : 
                    c.issueType === 'Academic' ? 'text-indigo-400 border-indigo-500/20' : 
                    'text-gray-400 border-gray-500/20'
                  }`}>
                    {c.issueType}
                  </span>
                  <span className="text-[10px] text-gray-600 font-bold">{new Date(c.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-300 text-sm font-medium">{c.description}</p>
                {c.teacherComment && (
                   <div className="mt-4 p-4 bg-indigo-600/5 rounded-xl border border-indigo-500/10">
                      <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mb-1">Faculty Resolution:</p>
                      <p className="text-indigo-200 text-xs italic">"{c.teacherComment}"</p>
                   </div>
                )}
              </div>
              <div className="flex-shrink-0">
                 <span className={`text-[10px] font-black uppercase tracking-widest ${c.status === 'Resolved' ? 'text-emerald-500' : 'text-rose-500 animate-pulse'}`}>
                    {c.status}
                 </span>
              </div>
            </div>
          )) : (
            <div className="py-12 text-center text-gray-600 font-black uppercase tracking-[0.4em] text-xs italic">
               No history found. Registry is clean.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentComplaintForm;

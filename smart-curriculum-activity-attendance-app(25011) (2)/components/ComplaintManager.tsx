
import React, { useState } from 'react';
import { Student, Complaint } from '../types';
import Modal from './Modal';

interface ComplaintManagerProps {
  students: Student[];
  onResolveComplaint: (studentId: string, complaintId: string, comment: string) => void;
}

const ComplaintManager: React.FC<ComplaintManagerProps> = ({ students, onResolveComplaint }) => {
  const [selectedComplaint, setSelectedComplaint] = useState<{ studentId: string, complaint: Complaint } | null>(null);
  const [comment, setComment] = useState('');

  const allComplaints = students.flatMap(s => (s.complaints || []).map(c => ({ studentId: s.id, complaint: c })))
    .sort((a, b) => b.complaint.createdAt - a.complaint.createdAt);

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    onResolveComplaint(selectedComplaint.studentId, selectedComplaint.complaint.id, comment);
    setSelectedComplaint(null);
    setComment('');
  };

  return (
    <div className="space-y-10">
      <h2 className="text-white font-black italic tracking-tighter uppercase text-2xl">Student Institutional Complaints</h2>
      
      <div className="bg-[#111827] rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
                <th className="p-8">Student Detail</th>
                <th className="p-8">Issue Type</th>
                <th className="p-8">Description</th>
                <th className="p-8">Status</th>
                <th className="p-8 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {allComplaints.length > 0 ? allComplaints.map(({ studentId, complaint }) => (
                <tr key={complaint.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-8">
                    <p className="text-white font-black text-sm uppercase italic">{complaint.studentName}</p>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{complaint.rollNumber}</p>
                  </td>
                  <td className="p-8">
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                      complaint.issueType === 'Fees' ? 'text-amber-400 bg-amber-600/10 border border-amber-500/20' : 
                      complaint.issueType === 'Academic' ? 'text-indigo-400 bg-indigo-600/10 border border-indigo-500/20' : 
                      'text-gray-400 bg-gray-600/10 border border-gray-500/20'
                    }`}>
                      {complaint.issueType}
                    </span>
                  </td>
                  <td className="p-8">
                    <p className="text-gray-400 text-xs line-clamp-2 max-w-xs">{complaint.description}</p>
                  </td>
                  <td className="p-8">
                    <span className={`text-[9px] font-black uppercase tracking-widest ${complaint.status === 'Resolved' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td className="p-8 text-right">
                    {complaint.status === 'Pending' ? (
                      <button 
                        onClick={() => setSelectedComplaint({ studentId, complaint })}
                        className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                      >
                        Respond
                      </button>
                    ) : (
                      <button 
                         onClick={() => setSelectedComplaint({ studentId, complaint })}
                        className="text-[10px] font-black uppercase tracking-widest text-gray-600 hover:text-gray-400"
                      >
                        View Record
                      </button>
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-20 text-center text-gray-600 font-black uppercase tracking-[0.4em] text-xs italic">
                    All registries clear. No pending complaints.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedComplaint && (
        <Modal title="Respond to Student Issue" onClose={() => setSelectedComplaint(null)}>
          <div className="p-4 space-y-6">
            <div className="bg-black/20 p-6 rounded-2xl border border-white/5">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Original Complaint Trace</p>
                <p className="text-white text-sm leading-relaxed">{selectedComplaint.complaint.description}</p>
            </div>
            
            {selectedComplaint.complaint.status === 'Resolved' && (
              <div className="bg-emerald-600/5 p-6 rounded-2xl border border-emerald-500/20">
                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">Institutional Resolution</p>
                <p className="text-gray-300 text-sm italic">"{selectedComplaint.complaint.teacherComment}"</p>
              </div>
            )}

            {selectedComplaint.complaint.status === 'Pending' && (
              <form onSubmit={handleResolve} className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Faculty Response / Resolution</label>
                  <textarea 
                    required
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-4 text-white text-sm outline-none focus:border-indigo-500 resize-none" 
                    rows={4}
                    placeholder="Enter resolution details..."
                  />
                </div>
                <div className="flex gap-4">
                  <button type="button" onClick={() => setSelectedComplaint(null)} className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px]">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-xl text-[10px] shadow-xl shadow-indigo-600/20">Mark as Resolved</button>
                </div>
              </form>
            )}
            
            {selectedComplaint.complaint.status === 'Resolved' && (
              <button onClick={() => setSelectedComplaint(null)} className="w-full py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px]">Close Archive</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ComplaintManager;

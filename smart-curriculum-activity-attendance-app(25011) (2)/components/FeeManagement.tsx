
import React, { useState } from 'react';
import { Student, FeeRecord } from '../types';
import Modal from './Modal';

interface FeeManagementProps {
  students: Student[];
  onUpdateFee: (studentId: string, feeRecord: FeeRecord) => void;
  onAddFee: (studentId: string, feeRecord: Omit<FeeRecord, 'id' | 'updatedAt'>) => void;
}

const FeeManagement: React.FC<FeeManagementProps> = ({ students, onUpdateFee, onAddFee }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [editingFee, setEditingFee] = useState<FeeRecord | null>(null);
  const [feeForm, setFeeForm] = useState({
    category: 'Tuition Fee',
    amount: 0,
    paidAmount: 0,
    dueDate: new Date().toISOString().split('T')[0],
    status: 'Pending' as 'Paid' | 'Pending' | 'Partial',
  });

  const handleOpenAdd = (studentId: string) => {
    setSelectedStudentId(studentId);
    setEditingFee(null);
    setFeeForm({
      category: 'Tuition Fee',
      amount: 0,
      paidAmount: 0,
      dueDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (studentId: string, fee: FeeRecord) => {
    setSelectedStudentId(studentId);
    setEditingFee(fee);
    setFeeForm({
      category: fee.category,
      amount: fee.amount,
      paidAmount: fee.paidAmount,
      dueDate: fee.dueDate,
      status: fee.status,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId) return;

    if (editingFee) {
      onUpdateFee(selectedStudentId, {
        ...editingFee,
        ...feeForm,
        updatedAt: Date.now(),
      });
    } else {
      onAddFee(selectedStudentId, feeForm);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-12">
      <h2 className="text-white font-black italic tracking-tighter uppercase text-2xl">Institutional Fee Registry</h2>
      
      <div className="space-y-8">
        {students.map(student => (
          <div key={student.id} className="bg-[#111827] rounded-[2.5rem] border border-white/5 overflow-hidden shadow-2xl transition-all hover:border-indigo-500/30">
            {/* Student Header */}
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center">
                  <span className="text-xl font-black text-indigo-400 italic">{student.name.charAt(0)}</span>
                </div>
                <div>
                  <h3 className="text-white font-black text-xl uppercase italic tracking-tight">{student.name}</h3>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{student.rollNumber} • {student.department} DEPT.</p>
                </div>
              </div>
              <button 
                onClick={() => handleOpenAdd(student.id)}
                className="px-6 py-2.5 bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all active:scale-95"
              >
                + Assign New Fee Entry
              </button>
            </div>

            {/* Fee Items */}
            <div className="p-4 sm:p-8 space-y-4">
              {(student.feeRecords || []).length > 0 ? student.feeRecords.map(fee => (
                <div key={fee.id} className="grid grid-cols-1 sm:grid-cols-4 items-center gap-6 p-6 bg-black/20 rounded-[1.5rem] border border-white/5 hover:bg-white/[0.02] transition-colors group">
                  <div>
                    <p className="text-white font-black text-sm uppercase italic">{fee.category}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                      fee.status === 'Paid' ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20' : 
                      fee.status === 'Partial' ? 'bg-amber-600/10 text-amber-400 border border-amber-500/20' : 
                      'bg-rose-600/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {fee.status}
                    </span>
                  </div>
                  <div className="text-gray-500 font-bold text-xs">
                    {fee.dueDate}
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-black text-lg">₹{fee.amount.toLocaleString()}</p>
                      <p className="text-[9px] text-gray-500 font-black uppercase">PAID: ₹{fee.paidAmount.toLocaleString()}</p>
                    </div>
                    <button 
                      onClick={() => handleOpenEdit(student.id, fee)}
                      className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      Manage
                    </button>
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center text-gray-600 font-black uppercase tracking-[0.3em] text-xs italic">
                  No records found.
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <Modal title={editingFee ? "Manage Fee Record" : "New Fee Assignment"} onClose={() => setIsModalOpen(false)}>
          <form onSubmit={handleSubmit} className="p-4 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Fee Category</label>
                <select 
                  value={feeForm.category}
                  onChange={e => setFeeForm({...feeForm, category: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500 appearance-none"
                >
                  <option>Tuition Fee</option>
                  <option>Library Fee</option>
                  <option>Exam Fee</option>
                  <option>Lab Fee</option>
                  <option>Activity Fee</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Total Amount (₹)</label>
                <input 
                  type="number" 
                  value={feeForm.amount}
                  onChange={e => setFeeForm({...feeForm, amount: Number(e.target.value)})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Paid Amount (₹)</label>
                <input 
                  type="number" 
                  value={feeForm.paidAmount}
                  onChange={e => {
                    const val = Number(e.target.value);
                    let status: any = 'Pending';
                    if (val >= feeForm.amount && feeForm.amount > 0) status = 'Paid';
                    else if (val > 0) status = 'Partial';
                    setFeeForm({...feeForm, paidAmount: val, status});
                  }}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white font-bold outline-none focus:border-indigo-500" 
                />
              </div>
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Due Date</label>
                <input 
                  type="date" 
                  value={feeForm.dueDate}
                  onChange={e => setFeeForm({...feeForm, dueDate: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white text-xs outline-none focus:border-indigo-500" 
                />
              </div>
            </div>
            <div className="flex gap-4 pt-4 border-t border-white/5">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all">Cancel</button>
              <button type="submit" className="flex-1 py-4 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-xl text-[10px] active:scale-95 transition-all shadow-xl shadow-indigo-600/20">
                {editingFee ? 'Update Record' : 'Assign to Registry'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default FeeManagement;

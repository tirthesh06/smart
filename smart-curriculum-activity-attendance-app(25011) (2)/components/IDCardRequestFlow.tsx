
import React, { useState } from 'react';
import { Student, IDCardRequest, IDCardRequestStatus } from '../types';
import AnimatedElement from './AnimatedElement';

interface IDCardRequestFlowProps {
  student: Student;
  onInitiateRequest: (request: IDCardRequest) => void;
}

const IDCardRequestFlow: React.FC<IDCardRequestFlowProps> = ({ student, onInitiateRequest }) => {
  const [isRequesting, setIsRequesting] = useState(false);
  const [formData, setFormData] = useState({
    dob: '',
    bloodGroup: '',
    contact: '',
    address: '',
    photoUrl: student.profilePictureUrl || ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newRequest: IDCardRequest = {
      id: `req-${Date.now()}`,
      studentId: student.id,
      status: IDCardRequestStatus.Step1_StaffReview,
      signatures: [],
      formData: formData
    };
    onInitiateRequest(newRequest);
    setIsRequesting(false);
  };

  if (student.idCardRequest) {
    const status = student.idCardRequest.status;
    const steps = [
      { name: 'Request Initiated', status: true },
      { name: 'Staff Review', status: status !== IDCardRequestStatus.Step1_StaffReview && status !== IDCardRequestStatus.Rejected },
      { name: 'HOD Approval', status: status === IDCardRequestStatus.Step3_CCApproval || status === IDCardRequestStatus.Approved },
      { name: 'CC Final Verification', status: status === IDCardRequestStatus.Approved }
    ];

    return (
      <div className="bg-gray-800/50 p-10 rounded-[2.5rem] border border-gray-700 max-w-4xl mx-auto">
        <h2 className="text-3xl font-black text-white uppercase italic mb-8">ID Card Approval Status</h2>
        
        <div className="space-y-12">
            {steps.map((step, idx) => (
                <div key={idx} className="flex items-center gap-6">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 ${step.status ? 'bg-emerald-600 border-emerald-400' : 'bg-gray-700 border-gray-600'}`}>
                        {step.status ? (
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                        ) : (
                            <span className="text-white font-bold">{idx + 1}</span>
                        )}
                    </div>
                    <div className="flex-1">
                        <p className={`text-lg font-bold uppercase tracking-widest ${step.status ? 'text-emerald-400' : 'text-gray-500'}`}>{step.name}</p>
                        {idx === 0 && <p className="text-gray-400 text-sm">Request submitted successfully. Waiting for departmental verification.</p>}
                        {idx === 1 && !step.status && status === IDCardRequestStatus.Step1_StaffReview && <p className="text-indigo-400 text-sm animate-pulse">Staff Review in progress...</p>}
                        {idx === 2 && !step.status && status === IDCardRequestStatus.Step2_HODApproval && <p className="text-indigo-400 text-sm animate-pulse">Waiting for HOD Signature...</p>}
                        {idx === 3 && !step.status && status === IDCardRequestStatus.Step3_CCApproval && <p className="text-indigo-400 text-sm animate-pulse">Final Compliance Review in progress...</p>}
                    </div>
                </div>
            ))}
        </div>

        <div className="mt-12 p-8 bg-indigo-900/20 rounded-3xl border border-indigo-500/30">
            <p className="text-indigo-200 text-sm leading-relaxed">
                Your ID card is being processed through the official institutional hierarchy. Once all signatures are obtained from the Staff, HOD, and CC, your digital ID will automatically appear here for download.
            </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800/50 p-10 rounded-[2.5rem] border border-gray-700 max-w-2xl mx-auto text-center">
      <div className="w-24 h-24 bg-indigo-600/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-indigo-500/30">
        <svg className="w-12 h-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0c0 .884-.896 1.798-2 1.798s-2-.914-2-1.798m8 0c0 .884.896 1.798 2 1.798s2-.914 2-1.798M10 6a2 2 0 012-2v0a2 2 0 012 2m-4 0v0" /></svg>
      </div>
      <h2 className="text-3xl font-black text-white uppercase italic mb-4">Request Official ID Card</h2>
      <p className="text-gray-400 mb-10">Institutional ID cards require a 3-step verification process (Staff Review, HOD Approval, and Compliance Committee Signature).</p>
      
      {!isRequesting ? (
        <button 
            onClick={() => setIsRequesting(true)}
            className="px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-indigo-600/20"
        >
            Start Verification Flow
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 text-left">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Date of Birth</label>
                    <input type="date" name="dob" value={formData.dob} onChange={handleInputChange} required className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white" />
                </div>
                <div>
                    <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Blood Group</label>
                    <select name="bloodGroup" value={formData.bloodGroup} onChange={handleInputChange} required className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white">
                        <option value="">Select</option>
                        <option value="A+">A+</option><option value="O+">O+</option><option value="B+">B+</option><option value="AB+">AB+</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Contact Number</label>
                <input type="tel" name="contact" value={formData.contact} onChange={handleInputChange} required placeholder="Phone number" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
                <label className="text-xs font-bold text-gray-500 uppercase block mb-1">Permanent Address</label>
                <textarea name="address" value={formData.address} onChange={handleInputChange} required rows={3} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white"></textarea>
            </div>
            <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsRequesting(false)} className="flex-1 py-4 bg-gray-700 text-white font-bold uppercase rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-indigo-600 text-white font-bold uppercase rounded-xl">Submit for Review</button>
            </div>
        </form>
      )}
    </div>
  );
};

export default IDCardRequestFlow;

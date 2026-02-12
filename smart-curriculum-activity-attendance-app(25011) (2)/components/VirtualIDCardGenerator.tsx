import React, { useState, useEffect, useRef } from 'react';
import { Student } from '../types';
import AnimatedElement from './AnimatedElement';

declare var QRCode: any;
declare var html2canvas: any;

interface VirtualIDCardGeneratorProps {
  student: Student;
  userEmail?: string;
}

const VirtualIDCardGenerator: React.FC<VirtualIDCardGeneratorProps> = ({ student, userEmail }) => {
  const qrRef = useRef<HTMLDivElement>(null);
  
  const formData = student.idCardRequest?.formData || {
    dob: '',
    bloodGroup: '',
    contact: '',
    address: '',
    photoUrl: student.profilePictureUrl || 'https://i.pravatar.cc/300'
  };

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 20;

    const renderQR = () => {
        if (qrRef.current) {
            const QRCodeLib = (window as any).QRCode;
            if (QRCodeLib) {
                qrRef.current.innerHTML = '';
                const verificationUrl = `${window.location.protocol}//${window.location.host}/?studentId=${encodeURIComponent(student.rollNumber)}`;
                new QRCodeLib(qrRef.current, {
                    text: verificationUrl,
                    width: 60,
                    height: 60,
                    colorDark : "#000000",
                    colorLight : "#ffffff",
                    correctLevel : QRCodeLib.CorrectLevel.H
                });
            } else if (attempts < maxAttempts) {
                attempts++;
                setTimeout(renderQR, 100);
            }
        }
    };
    renderQR();
  }, [student.rollNumber]);

  const handleDownloadImage = async () => {
    const element = document.getElementById('printable-id-card');
    if (!element) return;
    try {
        const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: null });
        const link = document.createElement('a');
        link.download = `ID_Card_${student.rollNumber}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Image generation failed", err);
    }
  };

  return (
    <AnimatedElement className="flex flex-col items-center justify-center py-8">
        <h2 className="text-3xl font-black text-white uppercase italic mb-8">Verified Virtual ID Card</h2>
        
        <div id="printable-id-card" className="w-[350px] h-[580px] bg-white rounded-3xl shadow-2xl overflow-hidden relative text-slate-900 font-sans border-2 border-slate-200 flex flex-col scale-100 origin-center">
            {/* Header */}
            <div className="bg-indigo-950 text-white p-6 text-center border-b-4 border-amber-400 relative">
                <h2 className="text-sm font-black uppercase tracking-tighter leading-none mb-1">MIT College of Railway Engineering</h2>
                <p className="text-[8px] font-bold text-amber-400 uppercase tracking-widest">Digital Identity Registry</p>
            </div>

            {/* Photo Section */}
            <div className="flex flex-col items-center p-6 bg-slate-50 border-b border-slate-100">
                <div className="w-28 h-28 rounded-2xl overflow-hidden border-4 border-white shadow-xl mb-4 relative">
                    <img src={formData.photoUrl} alt="Student" className="w-full h-full object-cover" />
                </div>
                <h1 className="text-xl font-black uppercase text-indigo-950 tracking-tighter">{student.name}</h1>
                <span className="px-3 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-black rounded-full uppercase mt-1">{student.department} DEPT.</span>
            </div>

            {/* Content Section */}
            <div className="p-6 flex-grow space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">PRN / Roll</p>
                        <p className="text-sm font-bold text-slate-800">{student.rollNumber}</p>
                    </div>
                    <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Blood Group</p>
                        <p className="text-sm font-bold text-slate-800">{formData.bloodGroup}</p>
                    </div>
                    <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">D.O.B</p>
                        <p className="text-sm font-bold text-slate-800">{formData.dob}</p>
                    </div>
                    <div>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Contact</p>
                        <p className="text-sm font-bold text-slate-800">{formData.contact}</p>
                    </div>
                </div>
                
                <div className="pt-4 border-t border-slate-100 space-y-3">
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Security Signatures</p>
                    {(student.idCardRequest?.signatures || []).map((sig, i) => (
                        <div key={i} className="flex justify-between items-center text-[9px] italic border-b border-slate-50 pb-1">
                            <span className="text-slate-500">{sig.roleName} Verified</span>
                            <span className="text-indigo-600 font-bold">{sig.signedBy}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer QR */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto flex justify-between items-center">
                <div className="flex flex-col">
                    <p className="text-[8px] text-slate-400 font-black uppercase mb-1 tracking-widest">Digital Auth Code</p>
                    <p className="text-[10px] font-mono font-bold text-slate-600">ID-{student.rollNumber}-{Date.now().toString().slice(-4)}</p>
                </div>
                <div ref={qrRef} className="bg-white p-1 rounded-lg border border-slate-200"></div>
            </div>
        </div>

        <div className="mt-12 flex gap-6">
            <button onClick={handleDownloadImage} className="px-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl shadow-indigo-600/20">Download Digital Badge</button>
            <button onClick={() => window.print()} className="px-10 py-4 bg-slate-800 hover:bg-slate-700 text-white font-black uppercase tracking-widest rounded-2xl transition-all border border-white/5">Print Official PDF</button>
        </div>
    </AnimatedElement>
  );
};

export default VirtualIDCardGenerator;
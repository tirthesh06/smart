
import React from 'react';
import { Student } from '../types';

interface PublicStudentProfileProps {
  student: Student;
}

const PublicStudentProfile: React.FC<PublicStudentProfileProps> = ({ student }) => {
  const totalClasses = student.attendance.length;
  const presentClasses = student.attendance.filter(a => a.status === 'Present').length;
  const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden max-w-md w-full animate-fade-in-up">
        {/* Header */}
        <div className="bg-blue-900 text-white p-6 text-center border-b-4 border-yellow-500 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            <h1 className="text-2xl font-bold uppercase tracking-wider relative z-10">MIT College of Railway Engineering</h1>
            <p className="text-blue-200 text-sm mt-1 relative z-10">Student Verification Profile</p>
        </div>

        {/* Body */}
        <div className="p-8 flex flex-col items-center">
            <div className="w-32 h-32 bg-gray-200 rounded-full overflow-hidden border-4 border-blue-900 shadow-lg mb-6 relative">
                <img 
                    src={student.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.name)}&background=random&size=256`} 
                    alt={student.name} 
                    className="w-full h-full object-cover"
                />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-1 text-center">{student.name}</h2>
            <span className="px-4 py-1 bg-blue-100 text-blue-800 text-sm font-bold rounded-full uppercase tracking-wide mt-2">
                {student.department}
            </span>

            <div className="w-full mt-8 space-y-4">
                <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500 font-medium">Roll Number (PRN)</span>
                    <span className="text-gray-900 font-bold">{student.rollNumber}</span>
                </div>
                <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500 font-medium">Academic Status</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-sm ${student.isAccessBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {student.isAccessBlocked ? 'BLOCKED' : 'ACTIVE'}
                    </span>
                </div>
                 <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-500 font-medium">Overall Attendance</span>
                    <span className={`font-bold ${attendancePercentage < 75 ? 'text-red-600' : 'text-green-600'}`}>
                        {attendancePercentage}%
                    </span>
                </div>
            </div>
            
            <div className="mt-8 p-4 bg-green-50 rounded-lg border border-green-200 w-full text-center">
                <div className="flex items-center justify-center gap-2 text-green-800 font-bold">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>Officially Verified</span>
                </div>
                <p className="text-xs text-green-600 mt-1">This profile is generated from official college records.</p>
            </div>
        </div>
        
        {/* Footer */}
        <div className="bg-gray-50 p-4 text-center border-t border-gray-200">
            <a href={window.location.pathname} className="text-indigo-600 font-medium hover:underline text-sm">
                &larr; Return to Login Portal
            </a>
        </div>
      </div>
    </div>
  );
};

export default PublicStudentProfile;

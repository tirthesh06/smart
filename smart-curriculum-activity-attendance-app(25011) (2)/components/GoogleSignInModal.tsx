
import React from 'react';

interface GoogleSignInModalProps {
  onClose: () => void;
  onSelectAccount: (email: string, name: string, photoUrl: string) => void;
}

const MOCK_GOOGLE_ACCOUNTS = [
  { name: 'Student Bob', email: 'student@school.com', photoUrl: 'https://i.pravatar.cc/150?u=student@school.com' },
  { name: 'Parent Carol', email: 'parent@school.com', photoUrl: 'https://i.pravatar.cc/150?u=parent@school.com' },
  { name: 'Teacher Alice', email: 'teacher@school.com', photoUrl: 'https://i.pravatar.cc/150?u=teacher@school.com' },
];

const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({ onClose, onSelectAccount }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-[100] flex items-center justify-center font-sans" onClick={onClose}>
      <div className="bg-white rounded-lg w-full max-w-[400px] overflow-hidden shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
        <div className="p-8 pb-4 text-center">
           <div className="flex justify-center mb-4">
             <svg className="w-12 h-12" viewBox="0 0 48 48">
                <path fill="#4285F4" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#34A853" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#EA4335" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
             </svg>
           </div>
           <h2 className="text-2xl font-medium text-gray-800 mb-1">Sign in with Google</h2>
           <p className="text-gray-600 text-base mb-6">Choose an account</p>
        </div>
        
        <div className="flex flex-col w-full">
            {MOCK_GOOGLE_ACCOUNTS.map(acc => (
                <button 
                    key={acc.email} 
                    onClick={() => onSelectAccount(acc.email, acc.name, acc.photoUrl)} 
                    className="flex items-center gap-4 px-8 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 w-full text-left transition-colors group"
                >
                    <img src={acc.photoUrl} alt={acc.name} className="w-10 h-10 rounded-full border border-gray-200" />
                    <div className="flex-1">
                        <p className="font-medium text-gray-700 text-sm group-hover:text-black">{acc.name}</p>
                        <p className="text-xs text-gray-500">{acc.email}</p>
                    </div>
                </button>
            ))}
            
            <button 
                onClick={() => onSelectAccount(`user-${Date.now()}@gmail.com`, 'New User', 'https://i.pravatar.cc/150')} 
                className="flex items-center gap-4 px-8 py-3 hover:bg-gray-50 border-b border-gray-100 w-full text-left transition-colors"
            >
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                </div>
                <div className="flex-1">
                    <p className="font-medium text-gray-700 text-sm">Use another account</p>
                </div>
            </button>

             <button 
                onClick={() => onSelectAccount(`new-${Date.now()}@gmail.com`, 'New Created User', 'https://i.pravatar.cc/150')} 
                className="flex items-center gap-4 px-8 py-3 hover:bg-gray-50 w-full text-left transition-colors"
            >
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </div>
                <div className="flex-1">
                    <p className="font-medium text-gray-700 text-sm">Create new account</p>
                </div>
            </button>
        </div>
        
        <div className="p-6 pt-4 text-center border-t border-gray-100 mt-2">
            <p className="text-xs text-gray-500 leading-relaxed">
                To continue, Google will share your name, email address, and language preference with the app.
            </p>
        </div>
      </div>
    </div>
  );
};

export default GoogleSignInModal;

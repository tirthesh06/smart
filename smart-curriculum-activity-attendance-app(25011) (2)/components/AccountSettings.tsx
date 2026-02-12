
import React, { useState } from 'react';
import { User } from '../types';
import Modal from './Modal';
import Spinner from './Spinner';
import FaceScan from './FaceScan';

interface AccountSettingsProps {
  user: User;
  onUpdateUser: (user: User) => void;
  onClose: () => void;
}

const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onUpdateUser, onClose }) => {
  const [scanOnLogin, setScanOnLogin] = useState(user.enableScanOnLogin || false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdatingFace, setIsUpdatingFace] = useState(false);

  const handleToggle = () => {
    setIsSaving(true);
    const newSetting = !scanOnLogin;
    setScanOnLogin(newSetting);

    // Simulate async save
    window.setTimeout(() => {
      onUpdateUser({ ...user, enableScanOnLogin: newSetting });
      setIsSaving(false);
    }, 500);
  };

  const handleFaceUpdate = (newPhotoUrl: string) => {
    onUpdateUser({ ...user, registeredPhotoUrl: newPhotoUrl });
    setIsUpdatingFace(false);
    alert("Biometric data updated successfully.");
  };

  return (
    <>
      {isUpdatingFace && (
        <FaceScan 
          mode="signup" 
          onSuccess={handleFaceUpdate} 
          onClose={() => setIsUpdatingFace(false)} 
          title="Update Face Identity"
        />
      )}
      <Modal title="Account Settings" onClose={onClose}>
        <div className="p-2 sm:p-4 text-gray-200 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-gray-900/50 rounded-2xl border border-white/5">
            <div className="mb-4 sm:mb-0 sm:mr-4">
              <h3 className="font-semibold text-white">Enable Face Scan on Login</h3>
              <p className="text-sm text-gray-400 max-w-md">
                For enhanced security, require a face scan every time you log in with your password.
              </p>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              {isSaving && <Spinner />}
              <button
                role="switch"
                aria-checked={scanOnLogin}
                onClick={handleToggle}
                disabled={isSaving}
                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-800 ${
                  scanOnLogin ? 'bg-indigo-600' : 'bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
                    scanOnLogin ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 bg-gray-900/50 rounded-2xl border border-white/5">
            <div className="mb-4 sm:mb-0 sm:mr-4">
              <h3 className="font-semibold text-white">Biometric Identity</h3>
              <p className="text-sm text-gray-400 max-w-md">
                Update or reset your registered face scan to ensure accurate identification.
              </p>
            </div>
            <button
              onClick={() => setIsUpdatingFace(true)}
              className="px-6 py-2 bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-indigo-600 hover:text-white transition-all active:scale-95"
            >
              Update Face ID
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default AccountSettings;

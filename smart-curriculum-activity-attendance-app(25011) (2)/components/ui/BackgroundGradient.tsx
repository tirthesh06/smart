import React from 'react';

export const BackgroundGradient: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative w-full min-h-screen overflow-hidden selection:bg-indigo-500/30">
      {/* Gentle Ambient Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 blur-[120px] rounded-full animate-drift-slow opacity-60 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-violet-600/10 blur-[100px] rounded-full animate-drift-medium animation-delay-2000 opacity-50 pointer-events-none"></div>

      {/* Subtle Grid Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(currentColor 0.5px, transparent 0.5px)', backgroundSize: '40px 40px' }}>
      </div>

      <style>{`
        @keyframes drift {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(2%, -2%) scale(1.02); }
          100% { transform: translate(0, 0) scale(1); }
        }
        .animate-drift-slow { animation: drift 20s infinite ease-in-out; }
        .animate-drift-medium { animation: drift 15s infinite ease-in-out reverse; }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>

      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};
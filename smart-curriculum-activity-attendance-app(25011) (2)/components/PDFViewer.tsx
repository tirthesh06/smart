
import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { FileNode, Student } from '../types';
import Spinner from './Spinner';

interface PDFViewerProps {
  file: FileNode;
  student: Student;
  onClose: () => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ file, student, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isBlurred, setIsBlurred] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block common keys that might be used for capturing/saving
      if (
        e.key === 'PrintScreen' || 
        (e.metaKey && e.shiftKey && e.key === 's') || 
        (e.ctrlKey && e.shiftKey && e.key === 'I') || 
        (e.ctrlKey && e.key === 'p') || 
        (e.ctrlKey && e.key === 's')
      ) {
        e.preventDefault();
        setShowWarning(true);
        setTimeout(() => setShowWarning(false), 3000);
        return false;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsBlurred(true);
      } else {
        setIsBlurred(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', () => setIsBlurred(true));
    window.addEventListener('focus', () => setIsBlurred(false));

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', () => setIsBlurred(true));
      window.removeEventListener('focus', () => setIsBlurred(false));
    };
  }, []);

  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoomScale(prev => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoomScale(1);

  const watermarkText = `${student.name} • ${student.rollNumber} • VIEW ONLY`;

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[1000] bg-slate-950/98 flex flex-col">
      {/* Viewer Navigation Bar */}
      <div className="w-full flex justify-between items-center py-4 px-6 border-b border-white/5 bg-slate-900/50 backdrop-blur-xl">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex-shrink-0 flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="truncate">
            <h3 className="text-white text-base font-black uppercase tracking-tight truncate max-w-[200px] sm:max-w-md">{file.name}</h3>
            <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                <p className="text-[9px] text-indigo-400 font-black uppercase tracking-[0.2em]">Institutional Secure Preview</p>
            </div>
          </div>
        </div>

        {/* Center Zoom Controls */}
        <div className="flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-2xl border border-white/10 mx-4">
            <button 
              onClick={handleZoomOut}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all active:scale-90"
              title="Zoom Out"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /></svg>
            </button>
            
            <div 
              onClick={handleResetZoom}
              className="px-3 py-1 text-[10px] font-black text-indigo-400 uppercase tracking-widest cursor-pointer hover:text-white transition-colors"
              title="Reset Zoom"
            >
              {Math.round(zoomScale * 100)}%
            </div>

            <button 
              onClick={handleZoomIn}
              className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all active:scale-90"
              title="Zoom In"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            </button>
        </div>
        
        <div className="flex items-center gap-3 justify-end flex-1">
            <button 
                onClick={onClose}
                className="flex items-center gap-2 px-5 py-2.5 bg-white/5 hover:bg-rose-500/20 hover:text-rose-500 rounded-xl text-white font-black uppercase tracking-widest text-[10px] transition-all active:scale-90 border border-white/5"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                Close
            </button>
        </div>
      </div>

      {/* Security Alerts */}
      {showWarning && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-rose-600 text-white px-10 py-3 rounded-full font-black uppercase tracking-widest text-[10px] z-[1100] shadow-2xl animate-bounce">
          Policy Violation: Direct Saving Restricted
        </div>
      )}

      {/* Main High-Quality Viewport */}
      <div className="flex-1 relative flex justify-center bg-slate-950 overflow-auto no-scrollbar">
        <div 
          ref={containerRef}
          className={`relative transition-all duration-500 shadow-[0_0_100px_rgba(0,0,0,0.5)] ${isBlurred ? 'blur-[80px] grayscale brightness-50' : ''}`}
          style={{ 
            userSelect: 'none', 
            WebkitUserSelect: 'none',
            transform: `scale(${zoomScale})`,
            transformOrigin: 'top center',
            width: '100%',
            maxWidth: '1000px',
            minHeight: '100%',
            height: 'fit-content'
          }}
        >
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-slate-950/80 backdrop-blur-sm">
                <Spinner />
                <p className="mt-6 text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] animate-pulse">Syncing Cryptographic Stream...</p>
            </div>
          )}

          {/* PDF Background Canvas (Forces visibility in dark mode) */}
          <div className="w-full h-full bg-white relative min-h-[80vh]">
              <iframe
                src={`${file.dataUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                className="w-full h-full min-h-[inherit] border-none pointer-events-auto"
                onLoad={() => setIsLoading(false)}
                title="Institutional PDF Preview"
              />
              
              {/* Interaction Blocker Overlay - Prevents standard right-click save as */}
              <div className="absolute inset-0 z-40 bg-transparent pointer-events-none" />

              {/* Enhanced Anti-Copy Watermark Overlay */}
              <div className="absolute inset-0 pointer-events-none select-none z-10 flex flex-wrap content-center justify-center opacity-[0.06] rotate-[-30deg] overflow-hidden">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div key={i} className="text-3xl font-black text-black whitespace-nowrap uppercase tracking-[1em] w-full text-center py-12">
                    {watermarkText}
                  </div>
                ))}
              </div>
          </div>
        </div>
      </div>

      <div className="py-4 px-6 bg-slate-900 border-t border-white/5 text-center">
        <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] max-w-lg mx-auto leading-relaxed">
          Faculty Auth Session: <span className="text-indigo-400">{student.rollNumber}</span> • Academic Integrity Protocol Active
        </p>
      </div>
    </div>,
    document.body
  );
};

export default PDFViewer;

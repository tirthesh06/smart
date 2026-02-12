
import React, { useRef, useEffect, useState, useCallback } from 'react';
import Spinner from './Spinner';
import { verifyFaceMatch } from '../services/geminiService';

type FaceScanProps = {
  onClose: () => void;
  title?: string;
  isInsideContainer?: boolean;
} & (
  {
    mode: 'signup';
    onSuccess: (imageDataUrl: string) => void;
    registeredPhotoUrl?: never;
  } | {
    mode: 'login';
    onSuccess: (matchPerc: number) => void;
    registeredPhotoUrl: string;
  }
);

/**
 * BIOMETRIC IDENTITY SCANNER
 * Handles both initial registry (signup) and validation (login/attendance).
 */
const FaceScan: React.FC<FaceScanProps> = ({ onSuccess, onClose, title, mode, registeredPhotoUrl, isInsideContainer = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isMountedRef = useRef(true);
  
  const [status, setStatus] = useState<'idle' | 'scanning' | 'success'>('idle');
  const [comparisonStatus, setComparisonStatus] = useState<'idle' | 'comparing' | 'success' | 'fail'>('idle');
  const [message, setMessage] = useState('Position face in frame for security validation');
  const [matchPercentage, setMatchPercentage] = useState<number | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
        track.enabled = false;
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const setupCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 }
      });
      
      if (!isMountedRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          if (isMountedRef.current) setIsVideoReady(true);
        };
      }
    } catch (err) {
      if (isMountedRef.current) setMessage('Hardware Authorization Failed. Check permissions.');
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    setupCamera();
    return () => {
      isMountedRef.current = false;
      stopCamera();
    };
  }, [setupCamera, stopCamera]);

  const captureImage = (): string | null => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.8);
      }
    }
    return null;
  };

  const handleAction = async () => {
    if (mode === 'signup') {
      setStatus('scanning');
      setMessage('Analyzing biometric signature...');
      setTimeout(() => {
        const img = captureImage();
        if (img) {
          setStatus('success');
          stopCamera(); 
          onSuccess(img);
        }
      }, 800);
    } else {
      setComparisonStatus('comparing');
      setMessage('Verifying institutional identity...');
      const img = captureImage();
      if (img && registeredPhotoUrl) {
        try {
          const result = await verifyFaceMatch(registeredPhotoUrl, img);
          if (result) {
            setMatchPercentage(result.matchPercentage);
            if (result.isMatch) {
                setComparisonStatus('success');
                setMessage(`Identity Verified! Match Score: ${result.matchPercentage}%`);
                stopCamera(); 
                setTimeout(() => onSuccess(result.matchPercentage), 600);
            } else {
                setComparisonStatus('fail');
                setMessage('Face not recognized in registry');
            }
          } else {
            setComparisonStatus('fail');
            setMessage('Biometric mismatch detected');
          }
        } catch (e) {
          setComparisonStatus('fail');
          setMessage('Secure link interrupted.');
        }
      }
    }
  };

  return (
    <div className={isInsideContainer ? "" : "fixed inset-0 bg-black/90 z-[200] flex items-center justify-center p-4 backdrop-blur-md"}>
      <div className="w-full max-w-2xl bg-gray-900 rounded-[3rem] p-10 text-center border border-white/5 shadow-2xl">
        <h2 className="text-2xl font-black text-white mb-8 uppercase tracking-tight italic">
          {mode === 'signup' ? 'Institutional Biometric Registry' : (title || 'Secure Identity Scan')}
        </h2>
        
        <div className="flex flex-col md:flex-row gap-8 items-center justify-center mb-8">
            <div className="flex-1 space-y-4">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Live Terminal Feed</p>
                <div className="relative aspect-square w-full max-w-[260px] mx-auto">
                    <div className="w-full h-full rounded-3xl overflow-hidden border-4 border-indigo-600 relative bg-black shadow-2xl">
                        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover scale-x-[-1]" />
                        {(!isVideoReady && comparisonStatus !== 'success' && status !== 'success') && <div className="absolute inset-0 flex items-center justify-center bg-gray-900"><Spinner /></div>}
                        
                        {(status === 'success' || comparisonStatus === 'success') && (
                            <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg scale-110 animate-bounce">
                                    <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                </div>
                            </div>
                        )}

                        {(status === 'scanning' || comparisonStatus === 'comparing') && (
                            <div className="absolute inset-0 bg-indigo-500/10 flex items-center justify-center">
                                <Spinner />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {mode === 'login' && registeredPhotoUrl && (
                <div className="flex-1 space-y-4">
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Master Registry Record</p>
                    <div className="aspect-square w-full max-w-[260px] mx-auto">
                        <div className="w-full h-full rounded-3xl overflow-hidden border-4 border-emerald-500/30 relative bg-slate-800 shadow-2xl">
                            <img src={registeredPhotoUrl} alt="Registered" className="w-full h-full object-cover grayscale brightness-75 transition-all duration-700" />
                            {matchPercentage !== null && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                    <div className="flex flex-col">
                                        <span className="text-4xl font-black text-white italic">{matchPercentage}%</span>
                                        <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Registry Sync</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>

        <p className={`text-sm mb-10 h-4 font-bold ${comparisonStatus === 'fail' ? 'text-rose-400' : 'text-gray-400 uppercase tracking-widest'}`}>
          {message}
        </p>

        <div className="flex gap-4">
            <button 
                onClick={onClose}
                className="flex-1 py-4 bg-slate-800 text-white font-black uppercase tracking-widest rounded-2xl transition-all active:scale-95"
            >
                Cancel Process
            </button>
            <button 
                onClick={handleAction}
                disabled={!isVideoReady || status === 'scanning' || comparisonStatus === 'comparing' || status === 'success' || comparisonStatus === 'success'}
                className="flex-1 py-4 bg-[#5355f3] text-white font-black uppercase tracking-widest rounded-2xl transition-all shadow-xl shadow-indigo-600/20 active:scale-95 disabled:opacity-30"
            >
                {mode === 'signup' ? 'Capture Identity' : 'Verify Identity'}
            </button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

export default FaceScan;

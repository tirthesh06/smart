import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ChatAttachment } from '../types';
import { generateSmartChatStream } from '../services/geminiService';
import useLocalStorage from '../hooks/useLocalStorage';
import Spinner from './Spinner';

type AIMode = 'Gemini' | 'ChatGPT' | 'ThickGPT' | 'QuickSolve' | 'ImageGen' | 'ChartGen';

interface ChatSession {
  id: string;
  name: string;
  messages: ChatMessage[];
  timestamp: number;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [mode, setMode] = useState<AIMode>('ChatGPT');
  const [messages, setMessages] = useLocalStorage<ChatMessage[]>('academic-node-chat-v4', []);
  const [historyRegistry, setHistoryRegistry] = useLocalStorage<ChatSession[]>('chat-history-registry-v4', []);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [processStatus, setProcessStatus] = useState<string | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([]);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const welcomeMessage = `👋 Welcome! I'm your academic assistant. 

How can I help you today?
📄 Upload PDFs
🖼 Generate Images
📊 Create Charts
🤖 Change AI Modes
📜 View History`;

  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const handleClearChat = () => {
    if (messages.length > 0) {
      const session: ChatSession = {
        id: `session-${Date.now()}`,
        name: messages[0]?.text?.substring(0, 30) || 'Previous Session',
        messages: [...messages],
        timestamp: Date.now()
      };
      setHistoryRegistry(prev => [session, ...prev].slice(0, 20));
    }
    
    if (window.confirm("Archive and clear this chat session?")) {
      setMessages([]);
      setPendingAttachments([]);
      setProcessStatus("Chat cleared.");
      setTimeout(() => setProcessStatus(null), 2000);
    }
  };

  const loadFromHistory = (session: ChatSession) => {
    setMessages(session.messages);
    setIsHistoryOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length + pendingAttachments.length > 100) {
      alert("Maximum 100 files allowed.");
      return;
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const attachment: ChatAttachment = {
          id: `att-${Date.now()}-${Math.random()}`,
          name: file.name,
          mimeType: file.type,
          data: (loadEvent.target?.result as string).split(',')[1]
        };
        setPendingAttachments(prev => [...prev, attachment]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePendingAttachment = (id: string) => {
    setPendingAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSend = async () => {
    const textToSend = input.trim();
    if (!textToSend && pendingAttachments.length === 0) return;
    if (isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      attachments: [...pendingAttachments],
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setPendingAttachments([]);
    setIsLoading(true);
    setProcessStatus("Thinking...");
    
    const botMsgId = `b-${Date.now()}`;
    setMessages(prev => [...prev, { id: botMsgId, sender: 'bot', text: '', timestamp: Date.now() }]);

    try {
      const historyContext = messages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' as const : 'model' as const,
        parts: [{ text: m.text }]
      }));

      const stream = await generateSmartChatStream(
        textToSend,
        mode,
        historyContext,
        userMsg.attachments?.map(a => ({ mimeType: a.mimeType, data: a.data }))
      );

      let fullResponse = '';
      let base64Image = '';

      for await (const chunk of stream) {
        setProcessStatus("Responding...");
        for (const part of (chunk as any).candidates?.[0]?.content?.parts || []) {
           if (part.text) {
             fullResponse += part.text;
             setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullResponse } : m));
           }
           if (part.inlineData) {
              base64Image = `data:image/png;base64,${part.inlineData.data}`;
              setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, image: base64Image } : m));
           }
        }
      }
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: 'Sorry, I encountered an error. Please try again.' } : m));
    } finally {
      setIsLoading(false);
      setProcessStatus(null);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-3 transition-all duration-500">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)} 
          className="w-16 h-16 rounded-full bg-[#5355f3] shadow-2xl flex items-center justify-center border border-white/20 hover:scale-105 active:ring-4 active:ring-indigo-500/50 transition-all group"
        >
          <span className="text-2xl group-hover:rotate-12 transition-transform">🤖</span>
        </button>
      )}

      {isOpen && (
        <div className={`bg-[#111827] flex flex-col overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.7)] border border-white/10 animate-fade-in-up transition-all duration-500 ${isExpanded ? 'w-[92vw] h-[85vh] rounded-[3rem]' : 'w-[360px] md:w-[460px] h-[660px] rounded-[2.5rem]'}`}>
          
          <div className="px-8 py-6 bg-[#5355f3] text-white flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]"></div>
              <div>
                <h3 className="font-black text-[10px] uppercase tracking-[0.3em]">AI Assistant</h3>
                <p className="text-[8px] opacity-70 font-bold uppercase tracking-widest">{mode} Mode</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setIsHistoryOpen(!isHistoryOpen)} className={`p-2 rounded-xl transition-all active:scale-90 ${isHistoryOpen ? 'bg-white/30' : 'bg-white/10 hover:bg-white/20'}`} title="History">📜</button>
              <button onClick={handleClearChat} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-90" title="Archive">🧹</button>
              <button onClick={() => setIsExpanded(!isExpanded)} className="p-2 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-90">◱</button>
              <button onClick={() => setIsOpen(false)} className="p-2 bg-rose-600/20 hover:bg-rose-600/40 rounded-xl transition-all active:scale-90">✕</button>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden relative">
            {isHistoryOpen && (
              <div className="absolute inset-0 z-50 bg-[#0b1120] p-8 overflow-y-auto no-scrollbar animate-fade-in">
                 <h4 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em] mb-8">Registry Archives</h4>
                 <div className="space-y-4">
                    {historyRegistry.length > 0 ? historyRegistry.map(session => (
                      <button key={session.id} onClick={() => loadFromHistory(session)} className="w-full p-5 bg-white/5 border border-white/5 rounded-2xl text-left hover:border-indigo-500/50 transition-all group">
                        <p className="text-white text-xs font-bold truncate mb-1 group-hover:text-indigo-300">{session.name}</p>
                        <p className="text-[9px] text-gray-600 font-black uppercase">{new Date(session.timestamp).toLocaleString()}</p>
                      </button>
                    )) : <p className="text-gray-500 font-black uppercase tracking-widest text-xs italic text-center py-20">Registry empty.</p>}
                 </div>
                 <button onClick={() => setIsHistoryOpen(false)} className="w-full mt-10 py-4 bg-gray-800 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em]">Return</button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#0b1120] no-scrollbar">
              {messages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-indigo-500/5 rounded-[2.5rem] border border-indigo-500/10">
                  <div className="text-6xl mb-8 animate-float">🤖</div>
                  <div className="whitespace-pre-line text-[11px] text-indigo-200/70 font-black uppercase tracking-widest leading-loose">{welcomeMessage}</div>
                </div>
              )}
              
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[90%] shadow-2xl ${m.sender === 'user' ? 'bg-[#5355f3] text-white rounded-[1.8rem] rounded-tr-none px-6 py-5' : 'bg-[#1e293b] text-gray-200 rounded-[1.8rem] rounded-tl-none px-6 py-5 border border-white/5'}`}>
                    <div className="text-[13px] leading-relaxed whitespace-pre-wrap font-medium markdown-render">
                      {m.text}
                    </div>
                    {m.image && (
                      <div className="mt-4 rounded-xl overflow-hidden border border-white/10 shadow-lg bg-black/40 p-1">
                        <img src={m.image} alt="AI Gen" className="w-full h-auto rounded-lg" />
                      </div>
                    )}
                    {m.attachments && m.attachments.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                        {m.attachments.map(a => (
                          <div key={a.id} className="px-3 py-1.5 bg-black/40 rounded-lg text-[8px] font-black uppercase border border-white/5 text-gray-400">
                            {a.mimeType.includes('image') ? '🖼 Visual' : '📄 Doc'}: {a.name}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#1e293b] px-5 py-4 rounded-2xl flex items-center gap-4 border border-white/5 shadow-2xl">
                    <Spinner />
                    <span className="text-[9px] font-black uppercase text-indigo-400 tracking-[0.2em] animate-pulse">{processStatus || 'AI is thinking...'}</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          <div className="p-6 bg-[#111827] border-t border-white/5 space-y-4">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {(['ChatGPT', 'Gemini', 'ThickGPT', 'QuickSolve', 'ImageGen', 'ChartGen'] as AIMode[]).map(m => (
                <button key={m} onClick={() => setMode(m)} className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest transition-all border whitespace-nowrap ${mode === m ? 'bg-indigo-600 text-white border-transparent shadow-lg' : 'bg-gray-800 text-gray-500 border-white/5 hover:border-white/10'}`}>
                  {m === 'ImageGen' ? '🖼 Image' : m === 'ChartGen' ? '📊 Chart' : m}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={() => fileInputRef.current?.click()} className="p-4 bg-gray-800 text-gray-400 hover:text-white rounded-[1.2rem] border border-white/5 active:scale-95">📎</button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*,.pdf" className="hidden" />
              <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Ask something..." className="flex-1 bg-[#0b1120] border border-white/5 rounded-[1.2rem] px-6 py-4 text-white focus:border-indigo-500 outline-none text-sm font-medium shadow-inner" />
              <button onClick={handleSend} disabled={isLoading || (!input.trim() && pendingAttachments.length === 0)} className="p-4 bg-[#5355f3] text-white rounded-[1.2rem] shadow-xl shadow-indigo-600/30 active:scale-90 font-black text-xl disabled:opacity-30">➔</button>
            </div>
          </div>
        </div>
      )}
      
      <style>{`
        .markdown-render h3 { font-weight: 900; text-transform: uppercase; color: #818cf8; margin: 1rem 0 0.5rem 0; font-size: 0.8rem; letter-spacing: 0.05em; }
        .markdown-render p { margin-bottom: 0.75rem; }
        .markdown-render table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.8rem; }
        .markdown-render th, .markdown-render td { border: 1px solid rgba(255,255,255,0.1); padding: 0.5rem; text-align: left; }
        .markdown-render th { background: rgba(255,255,255,0.05); }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        .animate-float { animation: float 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default Chatbot;

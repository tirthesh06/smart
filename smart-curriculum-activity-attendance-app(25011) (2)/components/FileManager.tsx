import React, { useState, useMemo, useRef, useEffect } from 'react';
import { FileSystemNode, FolderNode, FileNode, Student } from '../types';
import Modal from './Modal';
import PDFViewer from './PDFViewer';
import Spinner from './Spinner';
import { saveFileNode, getAllFileNodes, deleteFileNode } from '../services/storageService';

interface FileManagerProps {
  mode: 'teacher' | 'student';
  studentData?: Student;
  onUploadSuccess?: (fileName: string) => void;
}

const FileManager: React.FC<FileManagerProps> = ({ mode, studentData, onUploadSuccess }) => {
  const [items, setItems] = useState<FileSystemNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [folderNameError, setFolderNameError] = useState('');
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [viewingFile, setViewingFile] = useState<FileNode | null>(null);
  
  // Load data from IndexedDB on mount
  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAllFileNodes();
        setItems(data || []);
      } catch (e) {
        console.error("Failed to load file system", e);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    window.setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  const breadcrumbs = useMemo(() => {
    const path: (FolderNode | { id: null; name: string })[] = [];
    let currentId = currentFolderId;
    while (currentId) {
      const folder = items.find(i => i.id === currentId) as FolderNode;
      if (folder) {
        path.unshift(folder);
        currentId = folder.parentId;
      } else {
        break; 
      }
    }
    path.unshift({ id: null, name: 'Root Directory' });
    return path;
  }, [currentFolderId, items]);

  const currentItems = useMemo(() => {
    const itemsInFolder = items.filter(item => item.parentId === currentFolderId);
    
    const visibleItems = mode === 'student' 
      ? itemsInFolder.filter(i => i.type === 'folder' || (i.type === 'file' && i.uploadStatus === 'success'))
      : itemsInFolder;

    const filteredItems = searchQuery.trim()
      ? visibleItems.filter(item =>
          item.name && item.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : visibleItems;

    return filteredItems.sort((a, b) => {
        if (a.type === b.type) return (a.name || '').localeCompare(b.name || '');
        return a.type === 'folder' ? -1 : 1;
      });
  }, [items, currentFolderId, searchQuery, mode]);

  const simulateUpload = (fileId: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 20) + 10;
      
      setItems(prev => {
        const itemIdx = prev.findIndex(i => i.id === fileId);
        if (itemIdx === -1) {
          clearInterval(interval);
          return prev;
        }

        const item = prev[itemIdx] as FileNode;
        const newItems = [...prev];

        if (progress >= 100) {
          clearInterval(interval);
          const updatedItem: FileNode = { ...item, progress: 100, uploadStatus: 'success' };
          newItems[itemIdx] = updatedItem;
          // Persist to IndexedDB
          saveFileNode(updatedItem).then(() => {
              if (onUploadSuccess) onUploadSuccess(updatedItem.name);
          }).catch(err => console.error("Sync Error:", err));
          return newItems;
        }

        newItems[itemIdx] = { ...item, progress: Math.min(progress, 99), uploadStatus: 'pending' };
        return newItems;
      });
    }, 400);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      showNotification("File size exceeds 100MB limit.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const fileId = `file-${Date.now()}`;
      const newFile: FileNode = {
        id: fileId,
        name: file.name,
        type: 'file',
        parentId: currentFolderId,
        dataUrl: e.target?.result as string,
        fileType: file.type,
        uploadStatus: 'pending',
        progress: 0
      };
      
      await saveFileNode(newFile);
      setItems(prev => [...prev, newFile]);
      simulateUpload(fileId);
    };
    reader.readAsDataURL(file);
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCreateFolder = async () => {
    setNewFolderName('');
    setFolderNameError('');
    setIsCreatingFolder(true);
  };

  const handleConfirmCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newFolderName.trim();
    if (!trimmedName) {
      setFolderNameError('Folder name is required.');
      return;
    }
    
    const newFolder: FolderNode = {
      id: `folder-${Date.now()}`,
      name: trimmedName,
      type: 'folder',
      parentId: currentFolderId,
    };
    
    await saveFileNode(newFolder);
    setItems(prev => [...prev, newFolder]);
    setIsCreatingFolder(false);
    showNotification(`Folder created.`);
  };

  const handleDelete = async (item: FileSystemNode) => {
    if (!window.confirm(`Permanently delete "${item.name}"?`)) return;
    await deleteFileNode(item.id);
    setItems(prev => prev.filter(i => i.id !== item.id));
  };

  const handleViewPDF = (file: FileNode) => {
    if (!file.name) return;
    if (file.fileType === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setViewingFile(file);
    } else {
      showNotification("Viewer supports PDF format only.", 'error');
    }
  }

  if (isLoading) return <div className="p-20 flex flex-col items-center gap-4"><Spinner /><p className="text-indigo-400 font-bold uppercase text-[10px] animate-pulse">Syncing Database...</p></div>;
  
  const FolderIcon = () => <svg className="w-6 h-6 text-indigo-400" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"></path></svg>;
  const PDFIcon = () => <svg className="w-6 h-6 text-rose-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd"></path></svg>;

  return (
    <div className="relative bg-[#1e293b]/40 p-8 rounded-[2rem] border border-white/5 shadow-xl">
      {notification && (
        <div className={`fixed top-24 right-8 p-4 rounded-2xl shadow-2xl text-white z-50 animate-bounce ${notification.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          <p className="text-xs font-black uppercase tracking-widest">{notification.message}</p>
        </div>
      )}

      {viewingFile && (
        <PDFViewer file={viewingFile} student={studentData || { name: 'Institutional Admin', rollNumber: 'FAC-001' } as Student} onClose={() => setViewingFile(null)} />
      )}
      
      {isCreatingFolder && (
        <Modal title="New Directory" onClose={() => setIsCreatingFolder(false)}>
          <form onSubmit={handleConfirmCreateFolder} className="p-2 space-y-4">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              className="w-full px-6 py-4 bg-slate-900 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-indigo-500 font-bold"
              placeholder="e.g., Semester 2 Study Guides"
              autoFocus
            />
            {folderNameError && <p className="text-xs text-rose-500 font-bold uppercase">{folderNameError}</p>}
            <button type="submit" className="w-full py-4 bg-indigo-600 text-white font-black uppercase tracking-widest rounded-2xl">Create Folder</button>
          </form>
        </Modal>
      )}

      <div className="flex flex-wrap justify-between items-center gap-6 mb-8">
        <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                {mode === 'teacher' ? 'Faculty Materials' : 'Academic Resources'}
            </h2>
            <p className="text-xs text-indigo-400 font-bold uppercase tracking-widest mt-1">Universal Material Sync</p>
        </div>
        {mode === 'teacher' && (
          <div className="flex gap-3">
            <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" accept=".pdf" />
            <button onClick={() => fileInputRef.current?.click()} className="px-5 py-2.5 text-xs font-black text-white bg-indigo-600 rounded-xl hover:bg-indigo-500 uppercase tracking-widest shadow-lg shadow-indigo-600/20 active:scale-95 transition-all">
              Upload PDF
            </button>
            <button onClick={handleCreateFolder} className="px-5 py-2.5 text-xs font-black text-white bg-slate-800 rounded-xl hover:bg-slate-700 uppercase tracking-widest active:scale-95 transition-all">
              New Folder
            </button>
          </div>
        )}
      </div>
      
      <nav className="mb-6 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">
        {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.id || 'root'}>
                <button onClick={() => setCurrentFolderId(crumb.id)} className="hover:text-indigo-400 transition-colors">{crumb.name}</button>
                {index < breadcrumbs.length - 1 && <span className="text-gray-700">/</span>}
            </React.Fragment>
        ))}
      </nav>

      <div className="mb-6">
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search files and folders..."
          className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm outline-none focus:ring-1 focus:ring-indigo-500"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-white/5 text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
            <tr>
              <th className="p-4">Name</th>
              <th className="p-4">Verification</th>
              <th className="p-4 text-right">View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {currentItems.length > 0 ? currentItems.map(item => (
              <tr key={item.id} className="hover:bg-white/5 transition-all group">
                <td className="p-4">
                  <button className={`flex items-center gap-4 text-white ${item.type === 'folder' ? 'cursor-pointer' : 'cursor-default'}`} onClick={() => {if (item.type === 'folder') setCurrentFolderId(item.id);}}>
                    {item.type === 'folder' ? <FolderIcon /> : <PDFIcon />}
                    <span className="font-bold text-sm tracking-tight">{item.name}</span>
                  </button>
                </td>
                <td className="p-4">
                  {item.type === 'file' && (
                    <div className="w-40">
                      {item.uploadStatus === 'pending' ? (
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${item.progress}%` }}></div>
                          </div>
                          <span className="text-[9px] font-black text-indigo-400">{item.progress}%</span>
                        </div>
                      ) : (
                        <span className="flex items-center gap-2 text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                           <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                           Secure
                        </span>
                      )}
                    </div>
                  )}
                  {item.type === 'folder' && <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">Folder</span>}
                </td>
                <td className="p-4 text-right">
                  <div className="flex gap-2 justify-end">
                    {item.type === 'file' && item.uploadStatus === 'success' && (
                      <button onClick={() => handleViewPDF(item as FileNode)} className="p-2.5 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-xl transition-all shadow-sm" title="View Document">
                         <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                         </svg>
                      </button>
                    )}
                    {mode === 'teacher' && (
                      <button onClick={() => handleDelete(item)} className="p-2.5 text-gray-600 hover:text-rose-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                           <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={3} className="text-center p-20 text-gray-600 font-bold uppercase tracking-widest text-[10px] italic">Empty Directory. Faculty haven't synced files yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FileManager;
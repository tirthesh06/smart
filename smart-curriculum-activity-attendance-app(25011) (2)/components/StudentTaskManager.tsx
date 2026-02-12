import React, { useState } from 'react';
import { Student, StudentTask, User } from '../types';
import Modal from './Modal';
import AnimatedElement from './AnimatedElement';

interface StudentTaskManagerProps {
  user: User;
  students: Student[];
  tasks: StudentTask[];
  onAdd: (task: StudentTask) => void;
  onDelete: (taskId: string) => void;
}

const StudentTaskManager: React.FC<StudentTaskManagerProps> = ({ user, students, tasks, onAdd, onDelete }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    studentId: 'all',
    title: '',
    description: '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const newTask: StudentTask = {
      id: `task-${Date.now()}`,
      teacherId: user.id,
      teacherName: user.name,
      studentId: formData.studentId,
      title: formData.title.trim(),
      description: formData.description.trim(),
      dueDate: formData.dueDate,
      status: 'Pending',
      createdAt: Date.now()
    };

    onAdd(newTask);
    setIsModalOpen(false);
    setFormData({ studentId: 'all', title: '', description: '', dueDate: new Date().toISOString().split('T')[0] });
  };

  const myTasks = (tasks || []).filter(t => t.teacherId === user.id);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-white uppercase tracking-widest">Teacher Assignment Portal</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95 text-sm"
        >
          + Create New Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myTasks.length > 0 ? myTasks.map(task => (
          <AnimatedElement key={task.id} className="glass-card p-6 rounded-2xl border-white/5 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-0.5 text-[10px] font-black uppercase tracking-widest rounded-full ${
                  task.status === 'Completed' ? 'bg-emerald-600/20 text-emerald-400' :
                  task.status === 'In Progress' ? 'bg-blue-600/20 text-blue-400' :
                  'bg-yellow-600/20 text-yellow-400'
                }`}>
                  {task.status}
                </span>
                <button 
                  onClick={() => onDelete(task.id)}
                  className="text-gray-500 hover:text-rose-400 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
              <h3 className="text-white font-bold mb-2">{task.title}</h3>
              <p className="text-sm text-gray-400 mb-4">{task.description}</p>
            </div>
            <div className="border-t border-white/5 pt-4 mt-auto">
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                <span className="text-indigo-400">Assigned To: {task.studentId === 'all' ? 'Entire Class' : (students || []).find(s => s.id === task.studentId)?.name}</span>
                <span className="text-gray-500">Due: {task.dueDate}</span>
              </div>
            </div>
          </AnimatedElement>
        )) : (
          <div className="col-span-full text-center py-20 bg-gray-900/50 rounded-2xl border border-dashed border-gray-700">
            <p className="text-gray-500 font-bold uppercase tracking-widest">No active tasks created yet.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <Modal title="Create Student Task" onClose={() => setIsModalOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-5 p-2">
            <div>
              <label className="text-xs font-bold text-white uppercase tracking-widest mb-2 block">Assign To</label>
              <select 
                value={formData.studentId}
                onChange={e => setFormData({...formData, studentId: e.target.value})}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">All Students</option>
                {(students || []).map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.rollNumber})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-white uppercase tracking-widest mb-2 block">Task Title</label>
              <input 
                type="text"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                placeholder="e.g., Submit Semester Project Plan"
                required
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-white uppercase tracking-widest mb-2 block">Description</label>
              <textarea 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                placeholder="Briefly describe the task requirements..."
                rows={3}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-white uppercase tracking-widest mb-2 block">Due Date</label>
              <input 
                type="date"
                value={formData.dueDate}
                onChange={e => setFormData({...formData, dueDate: e.target.value})}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex gap-4 pt-4">
              <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-gray-700 text-white font-bold rounded-xl">Cancel</button>
              <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-500 shadow-xl">Assign Task</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default StudentTaskManager;
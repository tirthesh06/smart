
import React, { useState } from 'react';
import { Student, Skill } from '../types';
import Modal from './Modal';
import AnimatedElement from './AnimatedElement';

// Props interface
interface SkillTrackerProps {
  student: Student;
  onAddSkill: (studentId: string, skillData: Omit<Skill, 'id'>) => void;
  onUpdateSkill: (studentId: string, updatedSkill: Skill) => void;
  onDeleteSkill: (studentId: string, skillId: string) => void;
}

// Form component inside the modal
const SkillForm: React.FC<{
    skill?: Skill | null;
    onSave: (skillData: Omit<Skill, 'id'>) => void;
    onClose: () => void;
}> = ({ skill, onSave, onClose }) => {
    const [name, setName] = useState(skill?.name || '');
    const [category, setCategory] = useState<'Technical' | 'Soft Skill' | 'Certification' | 'Project'>(skill?.category || 'Technical');
    const [dateAcquired, setDateAcquired] = useState(skill?.dateAcquired || '');
    const [description, setDescription] = useState(skill?.description || '');
    const [documentUrl, setDocumentUrl] = useState(skill?.documentUrl || '');
    const [error, setError] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (loadEvent) => {
                setDocumentUrl(loadEvent.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !dateAcquired) {
            setError('Skill name and date are required.');
            return;
        }
        onSave({ name: name.trim(), category, dateAcquired, description: description.trim(), documentUrl });
        onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="p-2 space-y-4">
            {error && <div className="p-3 bg-red-900/50 text-red-300 rounded-lg text-sm">{error}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Skill/Achievement Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-gray-700/50 rounded-lg p-2 text-white" required autoFocus/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1">Category</label>
                    <select value={category} onChange={e => setCategory(e.target.value as any)} className="w-full bg-gray-700/50 rounded-lg p-2 text-white">
                        <option>Technical</option>
                        <option>Soft Skill</option>
                        <option>Certification</option>
                        <option>Project</option>
                    </select>
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Date Acquired</label>
                <input type="date" value={dateAcquired} onChange={e => setDateAcquired(e.target.value)} className="w-full bg-gray-700/50 rounded-lg p-2 text-white" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full bg-gray-700/50 rounded-lg p-2 text-white" placeholder="e.g., Led a team of 4..."></textarea>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Supporting Document (Optional)</label>
              <input type="file" onChange={handleFileChange} accept="image/*,.pdf" className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-600/50 file:text-indigo-200 hover:file:bg-indigo-700/50" />
               {documentUrl && <a href={documentUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 mt-2 hover:underline">View current document</a>}
            </div>
            <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={onClose} className="px-6 py-2 bg-gray-600 rounded-lg hover:bg-gray-700">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-green-600 rounded-lg hover:bg-green-700">Save Skill</button>
            </div>
        </form>
    );
};

// Main component
const SkillTracker: React.FC<SkillTrackerProps> = ({ student, onAddSkill, onUpdateSkill, onDeleteSkill }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

    const handleAdd = () => {
        setEditingSkill(null);
        setIsModalOpen(true);
    };

    const handleEdit = (skill: Skill) => {
        setEditingSkill(skill);
        setIsModalOpen(true);
    };

    const handleDelete = (skillId: string) => {
        if (window.confirm('Are you sure you want to delete this skill?')) {
            onDeleteSkill(student.id, skillId);
        }
    };
    
    const handleSave = (skillData: Omit<Skill, 'id'>) => {
        if (editingSkill) {
            onUpdateSkill(student.id, { ...editingSkill, ...skillData });
        } else {
            onAddSkill(student.id, skillData);
        }
    };
    
    const studentSkills = student?.skills || [];

    const categorizedSkills = {
        'Technical': studentSkills.filter(s => s.category === 'Technical'),
        'Soft Skill': studentSkills.filter(s => s.category === 'Soft Skill'),
        'Certification': studentSkills.filter(s => s.category === 'Certification'),
        'Project': studentSkills.filter(s => s.category === 'Project'),
    };

    const CategorySection: React.FC<{ title: string, skills: Skill[] }> = ({ title, skills }) => (
        <AnimatedElement>
            <h3 className="text-xl font-bold text-indigo-400 mb-4">{title}</h3>
            {skills.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {skills.map(skill => (
                        <div key={skill.id} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="font-semibold text-white">{skill.name}</p>
                                    <p className="text-sm text-gray-400">{new Date(skill.dateAcquired).toLocaleDateString()}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => handleEdit(skill)} className="p-1 text-blue-400 hover:text-blue-300"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z"></path><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd"></path></svg></button>
                                    {/* FIX: Corrected onClick to pass skill.id directly instead of a nested function */}
                                    <button onClick={() => handleDelete(skill.id)} className="p-1 text-red-400 hover:text-red-300"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd"></path></svg></button>
                                </div>
                            </div>
                            {skill.description && <p className="text-sm text-gray-300 mt-2">{skill.description}</p>}
                            {skill.documentUrl && <a href={skill.documentUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-400 mt-2 inline-block hover:underline">View Document</a>}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-gray-500 italic">No items logged in this category yet.</p>
            )}
        </AnimatedElement>
    );

    return (
        <>
        {isModalOpen && (
            <Modal title={editingSkill ? 'Edit Skill' : 'Add New Skill'} onClose={() => setIsModalOpen(false)}>
                <SkillForm skill={editingSkill} onSave={handleSave} onClose={() => setIsModalOpen(false)} />
            </Modal>
        )}
        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
             <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold text-white">My Skills & Achievements</h2>
                <button onClick={handleAdd} className="px-4 py-2 font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-transform transform hover:scale-105">
                    + Add New Skill
                </button>
            </div>
            <div className="space-y-8">
                {Object.entries(categorizedSkills).map(([category, skills]) => (
                     <CategorySection key={category} title={category} skills={skills} />
                ))}
            </div>
        </div>
        </>
    );
};

export default SkillTracker;

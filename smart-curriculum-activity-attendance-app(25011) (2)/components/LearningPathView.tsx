import React from 'react';
import { LearningPath } from '../types';

interface LearningPathViewProps {
  learningPath: LearningPath;
}

const LearningPathView: React.FC<LearningPathViewProps> = ({ learningPath }) => {
  if (!learningPath) return null;
  
  const handlePrint = () => {
    window.print();
  };
  
  const iconMap: { [key: string]: string } = {
    Monday: '📅',
    Tuesday: '📚',
    Wednesday: '✏️',
    Thursday: '💡',
    Friday: '🎯',
    Saturday: '⭐',
    Sunday: '🧘',
  };

  // Helper to check if a string contains a specific day
  const getIconForDay = (dayStr: string) => {
      if (!dayStr) return '📅';
      for (const dayName in iconMap) {
          if (dayStr.includes(dayName)) return iconMap[dayName];
      }
      return '📅'; // Default
  };

  const dailyPlan = learningPath.daily_plan || [];

  return (
    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700" id="printable-timetable">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-timetable, #printable-timetable * {
            visibility: visible;
          }
          #printable-timetable {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
            border: none !important;
            padding: 20px !important;
          }
          #printable-timetable h2, #printable-timetable h3, #printable-timetable p, #printable-timetable span {
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .bg-gray-900\\/50 {
            background-color: #f9fafb !important;
            border: 1px solid #e5e7eb !important;
            color: black !important;
          }
          .text-indigo-400 { color: #4338ca !important; }
          .text-gray-300, .text-gray-400 { color: #4b5563 !important; }
          .text-white { color: #111827 !important; }
        }
      `}</style>
      <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2 text-indigo-400">Your Personal 7-Day Study Timetable</h2>
            <p className="text-gray-300 italic">"{learningPath.overall_summary || 'Synchronizing your academic roadmap...'}"</p>
          </div>
          <button 
            onClick={handlePrint}
            className="no-print px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
            Print
          </button>
      </div>

      <div className="space-y-4">
        {dailyPlan.length > 0 ? dailyPlan.map((day, index) => (
          <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 transition-all duration-300 hover:border-indigo-500 hover:shadow-lg break-inside-avoid">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <span className="text-xl">{getIconForDay(day.day)}</span>
                {day.day || `Day ${index + 1}`}: <span className="text-indigo-400">{day.focus_topic || 'Scheduled Study Session'}</span>
            </h3>
            <p className="text-sm text-gray-400 ml-8 mb-2">Estimated Time: {day.estimated_time || 'Variable'}</p>
            <div className="ml-8 pl-4 border-l-2 border-gray-600 space-y-2">
                <div>
                    <p className="font-semibold text-gray-200">Learning Activity:</p>
                    <p className="text-gray-300">{day.learning_activity || 'Core concept review and syllabus integration.'}</p>
                </div>
                <div>
                    <p className="font-semibold text-gray-200">Practice Task:</p>
                    <p className="text-gray-300">{day.practice_task || 'Complete relevant exercise sets from shared files.'}</p>
                </div>
            </div>
          </div>
        )) : (
          <div className="p-10 text-center bg-gray-900/50 rounded-xl border border-dashed border-gray-700">
             <p className="text-gray-500 font-bold uppercase tracking-widest italic">No daily schedules detected in plan data.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningPathView;
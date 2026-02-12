import React, { useState } from 'react';
import { Student, ActivitySuggestion } from '../types';
import { generateActivitySuggestions } from '../services/geminiService';
import Spinner from './Spinner';
import AnimatedElement from './AnimatedElement';

interface PersonalizedSuggestionsProps {
  student: Student;
}

const PersonalizedSuggestions: React.FC<PersonalizedSuggestionsProps> = ({ student }) => {
  const [suggestions, setSuggestions] = useState<ActivitySuggestion[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Track feedback for each suggestion by title
  const [feedback, setFeedback] = useState<{ [key: string]: 'like' | 'dislike' | null }>({});

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    const result = await generateActivitySuggestions(student);
    if (result) {
      setSuggestions(result);
      // Reset feedback when new suggestions are generated
      setFeedback({});
    } else {
      setError('Could not generate suggestions at this time. Please try again later.');
    }
    setIsLoading(false);
  };

  const handleFeedback = (title: string, type: 'like' | 'dislike') => {
    setFeedback(prev => ({
      ...prev,
      [title]: prev[title] === type ? null : type
    }));
  };
  
  const getCategoryIcon = (category: ActivitySuggestion['category']) => {
    switch (category) {
      case 'Online Course': return '🎓';
      case 'Workshop': return '🛠️';
      case 'Competition': return '🏆';
      case 'Project Idea': return '💡';
      case 'Reading': return '📚';
      default: return '⭐';
    }
  };

  const renderInitialState = () => (
    <div className="text-center">
      <div className="flex justify-center items-center mb-4">
        <svg className="w-12 h-12 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">Unlock Your Potential</h3>
      <p className="text-gray-400 mb-6 max-w-xl mx-auto">
        Get AI-powered suggestions for courses, workshops, and activities tailored to your academic profile, skills, and performance predictions.
      </p>
      <button
        onClick={handleGenerate}
        disabled={isLoading}
        className="px-6 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-transform transform hover:scale-105"
      >
        {isLoading ? 'Analyzing Profile...' : 'Discover Opportunities'}
      </button>
    </div>
  );

  const renderSuggestions = () => (
    <div>
      <h3 className="text-2xl font-bold text-white mb-4">AI-Powered Growth Plan for {student.name}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suggestions?.map((item, index) => (
          <AnimatedElement key={index} delay={index * 100}>
            <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700 h-full flex flex-col interactive-card">
              <h4 className="text-lg font-bold text-white flex items-start gap-3">
                <span className="text-2xl mt-1">{getCategoryIcon(item.category)}</span>
                <div>
                  {item.title}
                  <span className="block text-xs font-normal text-indigo-400 mt-1">{item.category}</span>
                </div>
              </h4>
              <p className="text-sm text-gray-300 mt-3 flex-grow">{item.description}</p>
              <div className="mt-4 pt-4 border-t border-gray-700">
                <p className="text-sm font-semibold text-gray-200">Why this is a good fit:</p>
                <p className="text-sm text-gray-400 italic">"{item.rationale}"</p>
              </div>
              
              {/* Feedback Mechanism */}
              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Helpful?</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleFeedback(item.title, 'like')}
                    className={`p-2 rounded-lg transition-all active:scale-90 ${feedback[item.title] === 'like' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    title="This is helpful"
                  >
                    <svg className="w-4 h-4" fill={feedback[item.title] === 'like' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.708c.94 0 1.708.768 1.708 1.708 0 .19-.032.379-.094.56l-2.056 5.922C18.129 18.665 17.65 19 17.132 19H9V10l3.12-3.12c.563-.563 1.477-.563 2.04 0 .564.563.564 1.477 0 2.04L14 10z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 10H5v9h4V10z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleFeedback(item.title, 'dislike')}
                    className={`p-2 rounded-lg transition-all active:scale-90 ${feedback[item.title] === 'dislike' ? 'bg-rose-600/20 text-rose-400' : 'bg-white/5 text-gray-400 hover:text-white'}`}
                    title="Not interested"
                  >
                    <svg className="w-4 h-4" fill={feedback[item.title] === 'dislike' ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M10 14H5.292c-.94 0-1.708-.768-1.708-1.708 0-.19.032-.379.094-.56l2.056-5.922C5.871 5.335 6.35 5 6.868 5H15v9l-3.12 3.12c-.563.563-1.477.563-2.04 0-.564-.563-.564-1.477 0-2.04L10 14z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 14h4V5h-4v9z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </AnimatedElement>
        ))}
      </div>
       <div className="text-center mt-8">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {isLoading ? 'Regenerating...' : 'Refresh Suggestions'}
            </button>
        </div>
    </div>
  );

  return (
    <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[200px]">
          <Spinner />
          <p className="mt-4 text-gray-300">Analyzing your unique academic signature...</p>
        </div>
      ) : error ? (
        <div className="text-center text-red-400 p-4 bg-red-900/20 rounded-lg">
          <p>{error}</p>
           <button onClick={handleGenerate} className="mt-4 px-4 py-2 bg-indigo-600 rounded-lg">Try Again</button>
        </div>
      ) : suggestions ? (
        renderSuggestions()
      ) : (
        renderInitialState()
      )}
    </div>
  );
};

export default PersonalizedSuggestions;
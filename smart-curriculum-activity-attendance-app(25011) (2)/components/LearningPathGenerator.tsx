import React, { useState } from 'react';
import { generatePersonalizedLearningPath } from '../services/geminiService';
import Spinner from './Spinner';
import { Student, LearningPath } from '../types';

interface LearningPathGeneratorProps {
  student: Student;
  onPlanGenerated: (learningPath: LearningPath) => void;
}

const LearningPathGenerator: React.FC<LearningPathGeneratorProps> = ({ student, onPlanGenerated }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const path = await generatePersonalizedLearningPath(student);
      // Ensure we have a valid path object with the required daily_plan array
      if (path && Array.isArray(path.daily_plan) && path.daily_plan.length > 0) {
        onPlanGenerated(path);
      } else {
        setError("The AI generated a partial response. Please try clicking generate again.");
      }
    } catch (err) {
      console.error("Path generation failure:", err);
      setError("Failed to generate a learning path due to a neural network timeout. Please retry.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700 mt-6">
      <h3 className="text-2xl font-bold mb-4 text-indigo-400">AI-Powered Learning Path</h3>
      
      {!student.learningPath && (
        <p className="text-gray-400 mb-4">
          Analyze {student.name}'s attendance data to generate a personalized weekly study plan.
        </p>
      )}

      {error && (
        <div className="bg-rose-900/30 border border-rose-500/50 p-4 rounded-xl mb-4 animate-fade-in-up">
           <p className="text-rose-400 text-sm font-bold text-center">{error}</p>
        </div>
      )}
      
      <div className="flex justify-center">
        <button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full md:w-1/2 flex items-center justify-center px-6 py-3 text-lg font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800 shadow-xl active:scale-95 transition-all"
        >
          {isLoading ? (
            <>
              <Spinner /> <span className="ml-2">Synchronizing Neural Data...</span>
            </>
          ) : student.learningPath ? (
            'Regenerate Plan'
          ) : (
            'Generate Personalized Plan'
          )}
        </button>
      </div>
       {student.learningPath && (
        <p className="text-xs text-gray-500 mt-2 text-center">
          A plan already exists. Clicking will generate a new one.
        </p>
      )}
    </div>
  );
};

export default LearningPathGenerator;
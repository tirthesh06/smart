
import React, { useState } from 'react';
import Modal from './Modal';
import { User } from '../types';

interface FeedbackFormProps {
  user: User;
  onClose: () => void;
  onSubmit: (rating: number, category: string, comment: string) => void;
}

const FeedbackForm: React.FC<FeedbackFormProps> = ({ user, onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('general');
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(rating, category, comment);
    setSubmitted(true);
    setTimeout(onClose, 2000);
  };

  if (submitted) {
    return (
        <Modal title="Feedback Sent" onClose={onClose}>
            <div className="p-8 text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-white mb-2">Thank You!</h3>
                <p className="text-gray-400">Your feedback helps us improve the learning experience.</p>
            </div>
        </Modal>
    )
  }

  return (
    <Modal title="Share Your Feedback" onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-2 space-y-6">
        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">How would you rate your experience?</label>
            <div className="flex gap-2 justify-center sm:justify-start">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`text-3xl transition-transform hover:scale-110 focus:outline-none ${rating >= star ? 'text-yellow-400' : 'text-gray-600'}`}
                        title={`${star} Star${star > 1 ? 's' : ''}`}
                    >
                        ★
                    </button>
                ))}
            </div>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors"
            >
                <option value="general">General Feedback</option>
                <option value="feature">Feature Request</option>
                <option value="bug">Report a Bug</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Comments</label>
            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors"
                placeholder="Tell us what you think..."
                required
            />
        </div>

        <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white font-medium transition-colors">Cancel</button>
            <button type="submit" disabled={rating === 0} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-colors">Submit Feedback</button>
        </div>
      </form>
    </Modal>
  );
};

export default FeedbackForm;

import React, { useState } from 'react';
import { getNextSunday } from '../utils/messageToDates';
import { rateLimiter } from '../utils/rateLimiter';
import { analytics } from '../utils/analytics';

interface InputFormProps {
  onGenerate: (message: string, startDate: string) => void;
}

export const InputForm: React.FC<InputFormProps> = ({ onGenerate }) => {
  const [message, setMessage] = useState('');
  const [startDate, setStartDate] = useState(getNextSunday());
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) return;
    
    // Track form interaction
    analytics.trackEvent('form_submit_attempt', {
      messageLength: message.length,
      startDate
    });
    
    // Check rate limiting
    const userKey = 'user'; // In a real app, you'd use user ID or IP
    if (!rateLimiter.isAllowed(userKey)) {
      setIsRateLimited(true);
      const timeLeft = rateLimiter.getRemainingTime(userKey);
      setRemainingTime(timeLeft);
      
      // Track rate limiting
      analytics.trackEvent('rate_limit_hit', {
        remainingTime: timeLeft,
        messageLength: message.length
      });
      
      // Show error for 3 seconds
      setTimeout(() => setIsRateLimited(false), 3000);
      return;
    }
    
    onGenerate(message.trim(), startDate);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          GitHub Message Planner
        </h1>
        <p className="text-gray-600 text-lg">
          Plan your GitHub contributions to spell out any message
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            Enter your message for the GitHub Contribution Graph
          </label>
          <input
            type="text"
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g., HELLO WORLD"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-github-green-200 focus:border-transparent text-lg"
            maxLength={20}
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            Maximum 20 characters. Only letters and spaces are supported.
          </p>
        </div>

        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
            Choose your start Sunday (leftmost week in GitHub graph)
          </label>
          <input
            type="date"
            id="startDate"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-github-green-200 focus:border-transparent"
            required
          />
          <p className="text-sm text-gray-500 mt-1">
            This should be a Sunday - the start of a week in GitHub's contribution graph.
          </p>
        </div>

        <button
          type="submit"
          disabled={isRateLimited}
          className={`w-full font-semibold py-3 px-6 rounded-lg transition-colors duration-200 text-lg ${
            isRateLimited 
              ? 'bg-gray-400 cursor-not-allowed text-gray-600' 
              : 'bg-github-green-200 hover:bg-github-green-300 text-white'
          }`}
        >
          {isRateLimited 
            ? `Please wait ${Math.ceil(remainingTime / 1000)}s before trying again` 
            : 'Generate Contribution Dates'
          }
        </button>
      </form>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-800 mb-2">How it works:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Enter any text message (letters and spaces only)</li>
          <li>• Choose a Sunday as your starting date</li>
          <li>• Get a list of specific dates to make GitHub contributions</li>
          <li>• Your contribution graph will visually spell out your message!</li>
        </ul>
      </div>
    </div>
  );
};

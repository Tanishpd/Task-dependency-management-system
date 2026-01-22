/**
 * TASK 6: Loading Spinner Component
 * Shows loading states for API calls
 * Fulfills requirement: "Add loading states for API calls"
 */

import React from 'react';

const LoadingSpinner = ({ size = 'medium', message = 'Loading...' }) => {
  const sizeClasses = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div
        className={`
          ${sizeClasses[size]}
          border-4 border-gray-200 border-t-blue-500
          rounded-full animate-spin
        `}
      />
      {message && (
        <p className="mt-4 text-sm text-gray-600">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;

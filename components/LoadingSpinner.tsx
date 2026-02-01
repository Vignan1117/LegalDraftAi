
import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-4 text-gray-600">
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-gray-600" aria-hidden></div>
      <p className="mt-3 text-sm text-muted">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
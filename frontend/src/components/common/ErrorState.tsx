import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Service Unavailable',
  message = 'Failed to communicate with FireLens intelligence service. Please check connection.',
  onRetry,
  className = '',
}) => {
  return (
    <div className={`p-5 rounded-lg border border-red-200 bg-red-50 text-center ${className}`}>
      <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-600 mb-2">
        <AlertCircle className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-red-900">
        {title}
      </h4>
      <p className="text-xs text-red-700/90 mt-1 max-w-md mx-auto">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-red-300 text-xs font-medium text-red-800 hover:bg-red-50 transition-colors shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Connection</span>
        </button>
      )}
    </div>
  );
};

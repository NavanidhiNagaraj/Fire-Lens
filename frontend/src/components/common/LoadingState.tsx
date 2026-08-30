import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
  subMessage?: string;
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading data...',
  subMessage = 'Connecting to FireLens service',
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center ${className}`}>
      <div className="w-10 h-10 rounded-full border-2 border-maroon-100 flex items-center justify-center mb-3">
        <Loader2 className="w-5 h-5 text-maroon-800 animate-spin" />
      </div>
      <div className="text-xs font-semibold text-slate-800 tracking-wide uppercase">
        {message}
      </div>
      {subMessage && (
        <p className="text-xs text-slate-500 mt-1 max-w-sm">
          {subMessage}
        </p>
      )}
    </div>
  );
};

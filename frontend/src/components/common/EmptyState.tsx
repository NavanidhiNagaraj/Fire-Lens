import React from 'react';
import { ShieldCheck, LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No active wildfire detections',
  message = 'No observations or records returned matching the current criteria.',
  icon: Icon = ShieldCheck,
  action,
  className = '',
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center border border-dashed border-slate-200 rounded-lg bg-white ${className}`}>
      <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mb-2.5 text-slate-400">
        <Icon className="w-5 h-5" />
      </div>
      <h4 className="text-sm font-semibold text-slate-800">
        {title}
      </h4>
      <p className="text-xs text-slate-500 mt-1 max-w-sm">
        {message}
      </p>
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
};

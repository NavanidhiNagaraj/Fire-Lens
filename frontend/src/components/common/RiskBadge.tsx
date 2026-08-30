import React from 'react';
import { getRiskColorClass } from '../../utils/formatters';
import { RiskLevel } from '../../types/risk';

interface RiskBadgeProps {
  level?: string | RiskLevel | null;
  score?: number | null;
  className?: string;
  showScore?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  level,
  score,
  className = '',
  showScore = false,
}) => {
  const normLevel = (level || 'LOW').toUpperCase();
  const colors = getRiskColorClass(normLevel);
  const isCritical = normLevel === 'CRITICAL';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold uppercase tracking-wide ${colors.badge} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isCritical ? 'bg-red-600 animate-ping' : 'bg-current'}`} />
      <span>{normLevel}</span>
      {showScore && score !== undefined && score !== null && (
        <span className="opacity-80 pl-1 border-l border-current/30 font-mono text-[11px]">
          {score.toFixed(0)}
        </span>
      )}
    </span>
  );
};

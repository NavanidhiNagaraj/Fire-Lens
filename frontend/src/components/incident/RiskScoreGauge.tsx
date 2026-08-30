import React from 'react';
import { getRiskColorClass } from '../../utils/formatters';

interface RiskScoreGaugeProps {
  score: number;
  level?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskScoreGauge: React.FC<RiskScoreGaugeProps> = ({
  score,
  level = 'LOW',
  size = 'md',
}) => {
  const normLevel = (level || 'LOW').toUpperCase();
  const colors = getRiskColorClass(normLevel);

  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const dimension = size === 'lg' ? 160 : size === 'md' ? 120 : 80;
  const strokeWidth = size === 'lg' ? 10 : size === 'md' ? 8 : 6;
  const scoreFontSize = size === 'lg' ? 'text-3xl' : size === 'md' ? 'text-2xl' : 'text-base';

  return (
    <div className="relative inline-flex items-center justify-center select-none">
      <svg
        width={dimension}
        height={dimension}
        className="transform -rotate-90"
        viewBox="0 0 100 100"
      >
        {/* Background Circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke="#f1f5f9"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress Circle */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          stroke={colors.hex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className={`${scoreFontSize} font-extrabold text-slate-900 font-mono tracking-tight leading-none`}>
          {Math.round(score)}
        </span>
        <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
          / 100
        </span>
      </div>
    </div>
  );
};

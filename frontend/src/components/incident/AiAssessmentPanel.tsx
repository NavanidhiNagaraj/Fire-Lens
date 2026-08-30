import React from 'react';
import { Sparkles, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatTimeAgo } from '../../utils/formatters';

interface AiAssessmentPanelProps {
  explanation?: string | null;
  recommendedAction?: string | null;
  recommendedPriority?: string | null;
  isAnalyzing?: boolean;
  onRunAnalysis?: () => void;
  lastAssessedAt?: string | null;
}

export const AiAssessmentPanel: React.FC<AiAssessmentPanelProps> = ({
  explanation,
  recommendedAction = 'MONITOR',
  recommendedPriority = 'MEDIUM',
  isAnalyzing = false,
  onRunAnalysis,
  lastAssessedAt,
}) => {
  const getActionBadgeColor = (action?: string | null) => {
    switch ((action || 'MONITOR').toUpperCase()) {
      case 'DEPLOY':
      case 'EVACUATE':
      case 'ESCALATE':
        return 'bg-red-50 text-red-800 border-red-200';
      case 'VERIFY':
      case 'DISPATCH':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'CONTAIN':
      case 'MONITOR':
      default:
        return 'bg-sky-50 text-sky-800 border-sky-200';
    }
  };

  return (
    <div className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-sm select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-maroon-50 text-maroon-800">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              AI Operational Incident Assessment
            </h4>
            <p className="text-[11px] text-slate-500">
              Multi-Agent LLM Reasoning & Planning Synthesis
            </p>
          </div>
        </div>

        {onRunAnalysis && (
          <button
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-semibold transition-colors disabled:opacity-50 shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Synthesizing...' : 'Run AI Analysis'}</span>
          </button>
        )}
      </div>

      {/* Recommended Action Pill Strip */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="text-xs font-medium text-slate-500">Directive:</div>
        <span
          className={`text-xs font-bold px-2.5 py-0.5 rounded-md border uppercase ${getActionBadgeColor(
            recommendedAction
          )}`}
        >
          {recommendedAction || 'MONITOR'}
        </span>

        <span className="text-slate-300">•</span>

        <div className="text-xs font-medium text-slate-500">Priority:</div>
        <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-800 border border-slate-200 uppercase">
          {recommendedPriority || 'MEDIUM'}
        </span>

        {lastAssessedAt && (
          <span className="text-[11px] text-slate-400 ml-auto">
            Updated {formatTimeAgo(lastAssessedAt)}
          </span>
        )}
      </div>

      {/* Explanation Text */}
      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-sans">
        {explanation || 'No synthesized narrative analysis available for this incident.'}
      </div>
    </div>
  );
};

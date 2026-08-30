import React from 'react';
import { TimelineEvent } from '../../types/timeline';
import { formatDate, formatTimeAgo } from '../../utils/formatters';
import { Clock, ShieldAlert, CheckCircle2, User, Radio, Cpu } from 'lucide-react';

interface IncidentTimelineProps {
  events: TimelineEvent[];
}

export const IncidentTimeline: React.FC<IncidentTimelineProps> = ({ events }) => {
  const getEventIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'INCIDENT_DETECTED':
        return Radio;
      case 'RISK_ASSESSED':
        return Cpu;
      case 'REPORT_VERIFIED':
        return CheckCircle2;
      case 'ALERT_DISPATCHED':
        return ShieldAlert;
      default:
        return Clock;
    }
  };

  return (
    <div className="space-y-4 select-none">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
          Incident Audit & Operation Timeline ({events.length})
        </h4>
        <span className="text-[11px] text-slate-400">Chronological Event Trail</span>
      </div>

      {events.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50">
          No audit timeline events recorded for this incident yet.
        </div>
      ) : (
        <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {events.map((event, idx) => {
            const Icon = getEventIcon(event.event_type);

            return (
              <div key={event.id || idx} className="relative group">
                {/* Bullet */}
                <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white border-2 border-maroon-800 flex items-center justify-center shadow-xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-maroon-800" />
                </div>

                <div className="p-3 rounded-lg border border-slate-200/80 bg-white shadow-xs hover:border-slate-300 transition-colors">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-maroon-800" />
                      {event.title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatTimeAgo(event.created_at)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 font-sans leading-relaxed mb-2">
                    {event.description}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-100">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      <span>{event.actor_name || 'FireLens System'}</span>
                    </span>
                    <span className="font-mono">{formatDate(event.created_at)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

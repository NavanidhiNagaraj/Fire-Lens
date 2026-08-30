import React from 'react';
import {
  Radio,
  Cpu,
  CheckCircle2,
  BellRing,
  Truck,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { IncidentListItem } from '../../types/incident';

interface ThreatRadarPulseProps {
  incidents: IncidentListItem[];
  detectionsCount: number;
}

export const ThreatRadarPulse: React.FC<ThreatRadarPulseProps> = ({
  incidents = [],
  detectionsCount = 0,
}) => {
  const assessedCount = incidents.length;
  const verifiedCount = incidents.filter(
    (i) => i.verification_status === 'COMMUNITY_VERIFIED' || i.verification_status === 'MANUALLY_VERIFIED'
  ).length;
  const alertCount = incidents.filter(
    (i) => i.status === 'PENDING_APPROVAL' || i.risk_level === 'CRITICAL'
  ).length;
  const deployCount = incidents.filter(
    (i) => i.status === 'DISPATCHED'
  ).length;
  const resolveCount = incidents.filter(
    (i) => i.status === 'RESOLVED' || i.status === 'CONTAINED'
  ).length;

  const steps = [
    { id: 'detect', name: 'Detect', count: detectionsCount, icon: Radio, sub: 'Satellite' },
    { id: 'assess', name: 'Assess', count: assessedCount, icon: Cpu, sub: 'AI Risk Engine' },
    { id: 'verify', name: 'Verify', count: verifiedCount, icon: CheckCircle2, sub: 'Ground Truth' },
    { id: 'alert', name: 'Alert', count: alertCount, icon: BellRing, sub: 'Approval' },
    { id: 'deploy', name: 'Deploy', count: deployCount, icon: Truck, sub: 'Response Tasks' },
    { id: 'resolve', name: 'Resolve', count: resolveCount, icon: ShieldCheck, sub: 'Contained' },
  ];

  return (
    <div className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-sm">
      <div className="flex items-center justify-between mb-3 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-maroon-700" />
          <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Response Workflow Pipeline
          </span>
        </div>
        <span className="text-[11px] text-slate-400">
          Live Operational Progression
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={step.id}
              className="relative p-2.5 rounded-lg border border-slate-100 bg-slate-50 flex flex-col justify-between hover:bg-maroon-50/40 transition-colors"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-700">
                  {step.name}
                </span>
                <Icon className="w-3.5 h-3.5 text-maroon-800" />
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-[10px] text-slate-500 truncate">
                  {step.sub}
                </span>
                <span className="text-sm font-bold text-slate-900 font-mono">
                  {step.count}
                </span>
              </div>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-slate-300">
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

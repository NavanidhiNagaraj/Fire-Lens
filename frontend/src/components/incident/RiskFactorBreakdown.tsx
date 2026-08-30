import React from 'react';
import { RiskFactors } from '../../types/risk';
import { Users, Wind, Flame, Building2, CheckCircle2 } from 'lucide-react';

interface RiskFactorBreakdownProps {
  factors?: RiskFactors | null;
}

export const RiskFactorBreakdown: React.FC<RiskFactorBreakdownProps> = ({ factors }) => {
  const pop = factors?.population_proximity ?? 0;
  const wind = factors?.wind_risk ?? 0;
  const frp = factors?.fire_intensity ?? 0;
  const infra = factors?.critical_infrastructure ?? 0;
  const conf = factors?.verification_confidence ?? 0;

  const factorList = [
    {
      key: 'proximity',
      label: 'Population Proximity',
      icon: Users,
      score: pop,
      weight: 0.30,
      color: 'bg-red-500',
      description: 'Proximity buffer to inhabited settlements and tribal hamlets',
    },
    {
      key: 'wind',
      label: 'Wind Vector Threat',
      icon: Wind,
      score: wind,
      weight: 0.25,
      color: 'bg-orange-500',
      description: 'Wind velocity and directional alignment towards assets',
    },
    {
      key: 'frp',
      label: 'Fire Radiative Power (FRP)',
      icon: Flame,
      score: frp,
      weight: 0.20,
      color: 'bg-amber-500',
      description: 'Satellite thermal energy intensity (MW)',
    },
    {
      key: 'infrastructure',
      label: 'Critical Infrastructure',
      icon: Building2,
      score: infra,
      weight: 0.15,
      color: 'bg-purple-500',
      description: 'Schools, clinics, roads, power lines, reserve boundary',
    },
    {
      key: 'verification',
      label: 'Verification Confidence',
      icon: CheckCircle2,
      score: conf,
      weight: 0.10,
      color: 'bg-emerald-500',
      description: 'Ground observer confirmation and satellite pass confidence',
    },
  ];

  return (
    <div className="space-y-3.5 select-none">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
          5-Factor Risk Weight Decomposition
        </h4>
        <span className="text-[11px] text-slate-400">
          Multi-Agent Model
        </span>
      </div>

      <div className="space-y-3">
        {factorList.map((f) => {
          const Icon = f.icon;
          const scorePercent = Math.min(100, Math.max(0, f.score));
          const weightPercent = Math.round(f.weight * 100);
          const weightedContribution = (f.score * f.weight);

          return (
            <div key={f.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <Icon className="w-3.5 h-3.5 text-slate-400" />
                  <span>{f.label}</span>
                  <span className="text-[10px] text-slate-400 font-normal">
                    ({weightPercent}% wt)
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-xs font-bold text-slate-900">
                    {f.score.toFixed(0)}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    +{weightedContribution.toFixed(1)} pts
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${f.color} rounded-full transition-all duration-700`}
                  style={{ width: `${scorePercent}%` }}
                />
              </div>

              {/* Description */}
              <div className="text-[11px] text-slate-500 truncate">
                {f.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

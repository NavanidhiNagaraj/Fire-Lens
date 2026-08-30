import React from 'react';
import {
  Flame,
  AlertTriangle,
  Radio,
  ShieldAlert,
  BellRing,
  LucideIcon,
} from 'lucide-react';
import { AnalyticsSummaryResponse } from '../../types/analytics';

interface KpiStripProps {
  analytics?: AnalyticsSummaryResponse | null;
  isLoading?: boolean;
}

interface KpiCardProps {
  label: string;
  value: number | string | undefined;
  icon: LucideIcon;
  sublabel?: string;
  iconColor: string;
  iconBg: string;
  isLoading?: boolean;
}

const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  icon: Icon,
  sublabel,
  iconColor,
  iconBg,
  isLoading,
}) => {
  return (
    <div className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-slate-500 truncate">
          {label}
        </span>
        <div className={`p-2 rounded-lg ${iconBg} ${iconColor}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between mt-1">
        {isLoading ? (
          <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
        ) : value !== undefined && value !== null ? (
          <div className="text-2xl font-bold text-slate-900 font-mono tracking-tight">
            {value}
          </div>
        ) : (
          <div className="text-sm text-slate-400 font-medium">—</div>
        )}

        {sublabel && (
          <span className="text-[11px] text-slate-400 font-medium truncate ml-2">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
};

export const KpiStrip: React.FC<KpiStripProps> = ({ analytics, isLoading }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
      <KpiCard
        label="Active Incidents"
        value={analytics?.active_incidents}
        icon={Flame}
        sublabel="Monitored"
        iconColor="text-maroon-800"
        iconBg="bg-maroon-50"
        isLoading={isLoading}
      />
      <KpiCard
        label="Critical Incidents"
        value={analytics?.critical_incidents}
        icon={ShieldAlert}
        sublabel="High priority"
        iconColor="text-red-600"
        iconBg="bg-red-50"
        isLoading={isLoading}
      />
      <KpiCard
        label="24h Detections"
        value={analytics?.detections_last_24_hours}
        icon={Radio}
        sublabel="Satellite VIIRS"
        iconColor="text-orange-600"
        iconBg="bg-orange-50"
        isLoading={isLoading}
      />
      <KpiCard
        label="High-Risk Areas"
        value={analytics?.high_risk_incidents}
        icon={AlertTriangle}
        sublabel="Threat corridors"
        iconColor="text-amber-600"
        iconBg="bg-amber-50"
        isLoading={isLoading}
      />
      <KpiCard
        label="Active Alerts"
        value={analytics?.alerts_sent}
        icon={BellRing}
        sublabel="Dispatched"
        iconColor="text-maroon-700"
        iconBg="bg-maroon-50"
        isLoading={isLoading}
      />
    </div>
  );
};

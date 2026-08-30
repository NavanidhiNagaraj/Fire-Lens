import React, { useState, useEffect, useCallback } from 'react';
import { analyticsApi } from '../api/analytics';
import { AnalyticsSummaryResponse } from '../types/analytics';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  BarChart3,
  Flame,
  ShieldAlert,
  Radio,
  LifeBuoy,
  RefreshCw,
  Activity,
} from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsSummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await analyticsApi.getAnalyticsSummary();
      setData(res);
    } catch (err: any) {
      console.error('Failed to fetch analytics', err);
      setError('Could not retrieve operational analytics.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const RISK_COLORS: Record<string, string> = {
    CRITICAL: '#dc2626',
    HIGH: '#ea580c',
    MEDIUM: '#d97706',
    LOW: '#16a34a',
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-200 p-2.5 rounded-lg shadow-md font-sans text-xs text-slate-800">
          <div className="font-bold text-slate-900 mb-1">{label || payload[0].name}</div>
          <div>
            Count: <strong className="text-maroon-800 font-mono">{payload[0].value}</strong>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">OPERATIONAL ANALYTICS</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Key telemetry distributions, risk breakdown vectors, and response resolution velocity.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={fetchAnalytics} />}

      {isLoading ? (
        <LoadingState message="Computing operational analytics..." />
      ) : data ? (
        <div className="space-y-5">
          {/* Top Velocity Stats Strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Avg Response Dispatch
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900 font-mono">
                  {data.average_response_time_minutes.toFixed(1)}
                </span>
                <span className="text-xs text-slate-500 font-medium">min</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Creation to task acceptance
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Task Completion Rate
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-slate-900 font-mono">
                  {data.response_tasks_total > 0
                    ? Math.round((data.response_tasks_completed / data.response_tasks_total) * 100)
                    : 100}
                  %
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  ({data.response_tasks_completed}/{data.response_tasks_total})
                </span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Operational closure rate
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                24h Detections
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-orange-600 font-mono">
                  {data.detections_last_24_hours}
                </span>
                <span className="text-xs text-slate-500 font-medium">points</span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                NASA FIRMS NRT Ingestion
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                Ground Verified Ratio
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-emerald-600 font-mono">
                  {data.active_incidents > 0
                    ? Math.round((data.verified_incidents / data.active_incidents) * 100)
                    : 0}
                  %
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  ({data.verified_incidents}/{data.active_incidents})
                </span>
              </div>
              <span className="text-[10px] text-slate-400 mt-1 block">
                Field observation confirmed
              </span>
            </div>
          </div>

          {/* Charts Row 1: Detection Time Series & Risk Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* 24-Hour Detection Histogram */}
            <div className="lg:col-span-8 p-5 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-maroon-800" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Satellite Thermal Detections (Last 24 Hours)
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">4-Hour Buckets</span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.detections_over_time}>
                    <defs>
                      <linearGradient id="colorDetections" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#800020" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#800020" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="date_hour"
                      stroke="#94a3b8"
                      fontSize={11}
                      tickLine={false}
                    />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="detection_count"
                      stroke="#800020"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorDetections)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Incidents by Risk Level */}
            <div className="lg:col-span-4 p-5 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-maroon-800" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Incidents by Risk Tier
                  </span>
                </div>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.incidents_by_risk} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                    <YAxis
                      dataKey="risk_level"
                      type="category"
                      stroke="#94a3b8"
                      fontSize={11}
                      width={70}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {data.incidents_by_risk.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={RISK_COLORS[entry.risk_level] || '#94a3b8'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2: Status Breakdown & Mitigation Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Status Breakdown */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Incident Workflow Status
                  </span>
                </div>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.incidents_by_status}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="status" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" fill="#800020" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Response Performance Summary */}
            <div className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <LifeBuoy className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Disaster Mitigation Summary
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-600">Total Disaster Alerts Issued:</span>
                  <span className="text-sm font-bold text-slate-900 font-mono">{data.alerts_sent}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-600">Critical Priority Incidents:</span>
                  <span className="text-sm font-bold text-red-600 font-mono">{data.critical_incidents}</span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-600">Active Unresolved Incidents:</span>
                  <span className="text-sm font-bold text-orange-600 font-mono">{data.active_incidents}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

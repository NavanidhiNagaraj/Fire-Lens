import React from 'react';
import { useSystemStatus } from '../../context/SystemStatusContext';
import { formatDate, formatTimeAgo } from '../../utils/formatters';
import { Radio, RefreshCw, Satellite } from 'lucide-react';

export const FirmsHealthCard: React.FC = () => {
  const { firmsStatus, isRefreshing, triggerFirmsRefresh } = useSystemStatus();

  const mode = firmsStatus?.mode || 'UNAVAILABLE';
  const isLive = mode === 'LIVE';
  const isDemo = mode === 'DEMO';

  return (
    <div className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-sm select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-maroon-50 text-maroon-800">
            <Satellite className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              NASA FIRMS Satellite Feed
            </h3>
            <p className="text-[11px] text-slate-500">VIIRS (Suomi-NPP, NOAA-20, NOAA-21)</p>
          </div>
        </div>

        <button
          onClick={triggerFirmsRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors disabled:opacity-50 text-xs font-medium"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-maroon-700' : ''}`} />
          <span>{isRefreshing ? 'Ingesting...' : 'Sync Satellite Data'}</span>
        </button>
      </div>

      {/* Mode Banner */}
      <div
        className={`p-3 rounded-lg border flex items-center justify-between gap-3 mb-3 ${
          isLive
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : isDemo
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-red-50 border-red-200 text-red-900'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-600' : isDemo ? 'bg-amber-600' : 'bg-red-600'}`} />
          <div>
            <div className="text-xs font-bold uppercase tracking-wide">
              Source Mode: {mode}
            </div>
            <div className="text-[11px] opacity-80">
              {isLive
                ? 'Consuming live observations from NASA FIRMS API.'
                : isDemo
                ? 'Operating on calibrated high-density demonstration scenario.'
                : 'NASA FIRMS telemetry is unreachable or offline.'}
            </div>
          </div>
        </div>

        <span className="text-[10px] px-2 py-0.5 rounded bg-white border border-current font-bold uppercase">
          {firmsStatus?.source || 'VIIRS'}
        </span>
      </div>

      {/* Metric Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-[10px] text-slate-500 uppercase tracking-wide block mb-1">
            Detections (3h)
          </span>
          <span className="text-base font-bold text-slate-900 font-mono">
            {firmsStatus?.detections_last_3_hours ?? 0}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-[10px] text-slate-500 uppercase tracking-wide block mb-1">
            Detections (24h)
          </span>
          <span className="text-base font-bold text-slate-900 font-mono">
            {firmsStatus?.detections_last_24_hours ?? 0}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-[10px] text-slate-500 uppercase tracking-wide block mb-1">
            Last Fetch
          </span>
          <span className="text-xs font-semibold text-slate-800 block truncate" title={formatDate(firmsStatus?.last_fetch)}>
            {formatTimeAgo(firmsStatus?.last_fetch)}
          </span>
        </div>

        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-[10px] text-slate-500 uppercase tracking-wide block mb-1">
            Latest Detection
          </span>
          <span className="text-xs font-semibold text-slate-800 block truncate" title={formatDate(firmsStatus?.latest_detection)}>
            {formatTimeAgo(firmsStatus?.latest_detection)}
          </span>
        </div>
      </div>
    </div>
  );
};

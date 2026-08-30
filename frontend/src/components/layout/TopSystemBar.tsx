import React from 'react';
import {
  Activity,
  Radio,
  RefreshCw,
  Clock,
  User,
} from 'lucide-react';
import { useSystemStatus } from '../../context/SystemStatusContext';
import { useAuth } from '../../context/AuthContext';

export const TopSystemBar: React.FC = () => {
  const {
    backendHealthy,
    firmsStatus,
    lastSync,
    utcTime,
    isRefreshing,
    triggerFirmsRefresh,
  } = useSystemStatus();
  const { user, role, isAuthenticated } = useAuth();

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between text-xs select-none z-20">
      {/* Left: Branding & Tagline */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-base font-extrabold tracking-tight text-maroon-800">
            FIRELENS
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500 font-medium hidden sm:inline text-xs">
            AI-Powered Wildfire Intelligence
          </span>
        </div>
      </div>

      {/* Right: Operational Health, Clock, Sync, User */}
      <div className="flex items-center gap-3 md:gap-4 text-slate-600">
        {/* System Status Pill */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200">
          <span className="relative flex h-2 w-2">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                backendHealthy ? 'bg-emerald-400' : 'bg-red-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                backendHealthy ? 'bg-emerald-600' : 'bg-red-600'
              }`}
            />
          </span>
          <span className="text-[11px] font-medium text-slate-700">
            {backendHealthy ? 'System Operational' : 'System Degraded'}
          </span>
        </div>

        {/* NASA FIRMS Feed Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px]">
          <Radio className="w-3 h-3 text-maroon-700" />
          <span className="text-slate-500">FIRMS:</span>
          <span className="font-semibold text-slate-800">
            {firmsStatus?.mode || 'Active'}
          </span>
        </div>

        {/* Refresh Action */}
        <button
          onClick={triggerFirmsRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors disabled:opacity-50 text-[11px] font-medium"
          title="Refresh NASA FIRMS data"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin text-maroon-700' : ''}`} />
          <span className="hidden sm:inline">{isRefreshing ? 'Syncing...' : 'Sync'}</span>
        </button>

        {/* UTC Clock */}
        <div className="hidden md:flex items-center gap-1 text-[11px] text-slate-500 font-mono">
          <Clock className="w-3 h-3 text-slate-400" />
          <span>{utcTime || '00:00 UTC'}</span>
        </div>

        {/* User Role Tag */}
        {isAuthenticated && user && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-700 bg-maroon-50 border border-maroon-200 px-2.5 py-0.5 rounded-full">
            <User className="w-3 h-3 text-maroon-700" />
            <span className="font-semibold text-maroon-900">{role || 'Operator'}</span>
          </div>
        )}
      </div>
    </header>
  );
};

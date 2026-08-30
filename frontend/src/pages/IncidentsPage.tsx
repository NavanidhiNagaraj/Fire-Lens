import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentsApi } from '../api/incidents';
import { IncidentListItem } from '../types/incident';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { formatCoords, formatDate, formatTimeAgo } from '../utils/formatters';
import {
  Flame,
  ShieldAlert,
  Search,
  ChevronRight,
  RefreshCw,
  ArrowUpDown,
} from 'lucide-react';

export const IncidentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<IncidentListItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchIncidents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await incidentsApi.listIncidents({
        status: statusFilter || undefined,
        risk_level: riskFilter || undefined,
        limit: 100,
      });
      setIncidents(res.incidents);
    } catch (err: any) {
      console.error('Failed to list incidents', err);
      setError('Could not retrieve incident records from backend.');
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, riskFilter]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  const filteredIncidents = incidents.filter((inc) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchId = inc.id.toLowerCase().includes(q);
      const matchCoords = `${inc.center_latitude},${inc.center_longitude}`.includes(q);
      return matchId || matchCoords;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">WILDFIRE INCIDENT DIRECTORY</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Clustered wildfire complexes, multi-agent risk scoring, and deployment state tracking.
          </p>
        </div>

        <button
          onClick={fetchIncidents}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
          <span>Refresh Incidents</span>
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={fetchIncidents} />}

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search incident ID, coords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-maroon-800 text-xs w-60 shadow-xs"
            />
          </div>

          {/* Risk Level Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] font-medium">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
            >
              <option value="">All Risk Levels</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] font-medium">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
            >
              <option value="">All Statuses</option>
              <option value="PENDING_APPROVAL">Pending Approval</option>
              <option value="DISPATCHED">Dispatched</option>
              <option value="CONTAINED">Contained</option>
              <option value="MONITORING">Monitoring</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-600">
          Showing <strong className="text-slate-900 font-bold">{filteredIncidents.length}</strong> incidents
        </div>
      </div>

      {/* Incidents Table */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          {isLoading ? (
            <LoadingState message="Fetching active incidents..." />
          ) : filteredIncidents.length === 0 ? (
            <EmptyState
              title="No active wildfire incidents"
              message="No incident clusters found matching the selected filter criteria."
            />
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Incident ID</th>
                  <th className="py-3 px-4">Location Coordinates</th>
                  <th className="py-3 px-4">Risk Threat</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4 text-center">Detections</th>
                  <th className="py-3 px-4 text-right">Total FRP</th>
                  <th className="py-3 px-4">Last Detected</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-sans">
                {filteredIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => navigate(`/incidents/${inc.id}`)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group text-slate-700"
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Flame
                          className={`w-4 h-4 ${
                            inc.risk_level === 'CRITICAL' ? 'text-red-600' : 'text-orange-500'
                          }`}
                        />
                        <span className="font-bold text-slate-900 group-hover:text-maroon-800 transition-colors">
                          {inc.id}
                        </span>
                        {inc.is_demo && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 font-medium">
                            Demo
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap font-mono text-xs text-slate-600">
                      {formatCoords(inc.center_latitude, inc.center_longitude)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <RiskBadge level={inc.risk_level} score={inc.risk_score} showScore={true} />
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusBadge status={inc.status} />
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">
                      {inc.verification_status.replace(/_/g, ' ')}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-bold font-mono">
                        {inc.detection_count}
                      </span>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-right font-mono font-bold text-slate-900">
                      {inc.total_frp.toFixed(1)} MW
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 text-xs">
                      {formatTimeAgo(inc.last_detected_at)}
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/incidents/${inc.id}`);
                        }}
                        className="py-1 px-2.5 rounded-md bg-slate-100 group-hover:bg-maroon-800 group-hover:text-white text-slate-700 font-medium transition-all inline-flex items-center gap-1 text-xs"
                      >
                        <span>Investigate</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

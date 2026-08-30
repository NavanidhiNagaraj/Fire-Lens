import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentsApi } from '../api/incidents';
import { firesApi } from '../api/fires';
import { analyticsApi } from '../api/analytics';
import { IncidentListItem } from '../types/incident';
import { FireDetection } from '../types/fire';
import { AnalyticsSummaryResponse } from '../types/analytics';
import { FireMap } from '../components/map/FireMap';
import { KpiStrip } from '../components/command-center/KpiStrip';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { formatCoords, formatDate, formatTimeAgo, getRiskColorClass } from '../utils/formatters';
import {
  Flame,
  ShieldAlert,
  ArrowRight,
  RefreshCw,
  MapPin,
  Clock,
  Layers,
  Sparkles,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const CommandCenterPage: React.FC = () => {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState<IncidentListItem[]>([]);
  const [detections, setDetections] = useState<FireDetection[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummaryResponse | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<IncidentListItem | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [incRes, detRes, anaRes] = await Promise.all([
        incidentsApi.listIncidents({ limit: 50 }),
        firesApi.getLatestFires(100),
        analyticsApi.getAnalyticsSummary(),
      ]);

      setIncidents(incRes.incidents);
      setDetections(detRes.detections);
      setAnalytics(anaRes);

      // Default select the first or most critical incident
      if (incRes.incidents.length > 0) {
        const critical = incRes.incidents.find((i) => i.risk_level === 'CRITICAL') || incRes.incidents[0];
        setSelectedIncident(critical);
      }
    } catch (err: any) {
      console.error('Failed to load command center data', err);
      setError('Could not retrieve telemetry from backend. Please ensure the server is running.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // Center map on selected incident or default coordinates
  const mapCenter: [number, number] = selectedIncident
    ? [selectedIncident.center_latitude, selectedIncident.center_longitude]
    : incidents.length > 0
    ? [incidents[0].center_latitude, incidents[0].center_longitude]
    : [11.6521, 76.6214];

  return (
    <div className="space-y-5">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">WILDFIRE INTELLIGENCE</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor active wildfire incidents, thermal satellite detections, and community risk corridors.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs self-start sm:self-auto disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={fetchDashboardData} />}

      {/* KPI Cards Row (Max 5 Compact Cards) */}
      <KpiStrip analytics={analytics} isLoading={isLoading} />

      {/* Main Content Area: Dominant Central Map + Selected Incident Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Central Map (covers most of area) */}
        <div className="lg:col-span-8 xl:col-span-9 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[520px] md:h-[620px]">
          {/* Map Header */}
          <div className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Layers className="w-4 h-4 text-maroon-800" />
              <span>Live Geographic Fire Map</span>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span>{incidents.length} active incidents</span>
              <span>•</span>
              <span>{detections.length} thermal points</span>
            </div>
          </div>

          {/* Map Canvas */}
          <div className="flex-1 relative">
            <FireMap
              incidents={incidents}
              detections={detections}
              center={mapCenter}
              zoom={10}
              selectedIncidentId={selectedIncident?.id}
              onSelectIncident={(inc) => setSelectedIncident(inc)}
            />
          </div>
        </div>

        {/* Right-Side Compact Incident Information Panel */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
            <div className="border-b border-slate-100 pb-3 mb-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Selected Incident
                </span>
                {selectedIncident && (
                  <RiskBadge
                    level={selectedIncident.risk_level}
                    score={selectedIncident.risk_score}
                    showScore={true}
                  />
                )}
              </div>

              {selectedIncident ? (
                <div>
                  <h3 className="text-lg font-black text-slate-900 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-maroon-800" />
                    {selectedIncident.id}
                  </h3>
                  <div className="text-xs text-slate-500 font-mono mt-0.5">
                    {formatCoords(selectedIncident.center_latitude, selectedIncident.center_longitude)}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-4 text-center">
                  Click an incident on the map to inspect telemetry
                </div>
              )}
            </div>

            {selectedIncident && (
              <div className="space-y-3 text-xs">
                {/* Metric Summary Rows */}
                <div className="space-y-2 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Status:</span>
                    <StatusBadge status={selectedIncident.status} />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Threat Level:</span>
                    <span className="font-bold text-slate-800">
                      {selectedIncident.risk_level}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Risk Score:</span>
                    <span className="font-bold text-slate-900 font-mono">
                      {selectedIncident.risk_score.toFixed(0)} / 100
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Verification:</span>
                    <span className="font-medium text-slate-800">
                      {selectedIncident.verification_status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Thermal Anomalies:</span>
                    <span className="font-bold text-orange-600 font-mono">
                      {selectedIncident.detection_count} points
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Total Intensity:</span>
                    <span className="font-bold text-slate-800 font-mono">
                      {selectedIncident.total_frp.toFixed(1)} MW
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-1 border-t border-slate-200/60 text-[11px]">
                    <span className="text-slate-500">Observed:</span>
                    <span className="text-slate-700 font-mono">
                      {formatTimeAgo(selectedIncident.last_detected_at)}
                    </span>
                  </div>
                </div>

                {/* Direct Action: View Full Incident */}
                <button
                  onClick={() => navigate(`/incidents/${selectedIncident.id}`)}
                  className="w-full py-2.5 px-4 rounded-lg bg-maroon-800 hover:bg-maroon-900 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <span>View Incident Intelligence</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Quick List of Active Incidents */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                Active Incidents ({incidents.length})
              </span>
              <button
                onClick={() => navigate('/incidents')}
                className="text-[11px] text-maroon-800 hover:underline font-semibold"
              >
                View all →
              </button>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {incidents.slice(0, 5).map((inc) => {
                const isSelected = selectedIncident?.id === inc.id;
                return (
                  <div
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`p-2 rounded-lg border text-xs cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-maroon-50 border-maroon-300'
                        : 'bg-slate-50/60 border-slate-100 hover:bg-slate-100/80'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Flame
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          inc.risk_level === 'CRITICAL' ? 'text-red-600' : 'text-orange-500'
                        }`}
                      />
                      <span className="font-bold text-slate-900 truncate">{inc.id}</span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <span className="text-[11px] font-mono font-bold text-slate-700">
                        {inc.risk_score.toFixed(0)}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

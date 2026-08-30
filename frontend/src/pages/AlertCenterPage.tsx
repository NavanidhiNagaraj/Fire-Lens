import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { alertsApi } from '../api/alerts';
import { incidentsApi } from '../api/incidents';
import { useAuth } from '../context/AuthContext';
import { AlertResponse } from '../types/alert';
import { IncidentListItem } from '../types/incident';
import { ApproveAlertModal } from '../components/incident/ApproveAlertModal';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { formatDate, formatTimeAgo } from '../utils/formatters';
import {
  BellRing,
  ShieldAlert,
  Send,
  RefreshCw,
  Search,
  CheckCircle2,
} from 'lucide-react';

export const AlertCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const { role, user } = useAuth();
  const [alerts, setAlerts] = useState<AlertResponse[]>([]);
  const [incidents, setIncidents] = useState<IncidentListItem[]>([]);
  const [selectedIncidentForAlert, setSelectedIncidentForAlert] = useState<string | null>(null);
  const [isApproveModalOpen, setIsApproveModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlertsData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [alertsRes, incsRes] = await Promise.all([
        alertsApi.listAlerts(),
        incidentsApi.listIncidents({ limit: 50 }),
      ]);
      setAlerts(alertsRes);
      setIncidents(incsRes.incidents);
    } catch (err: any) {
      console.error('Failed to load alerts', err);
      setError('Could not retrieve alerts from notification dispatch engine.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlertsData();
  }, [fetchAlertsData]);

  const filteredAlerts = alerts.filter((a) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.incident_code.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">EMERGENCY ALERT & NOTIFICATION CENTER</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Human-in-the-loop disaster alert authorization and multi-channel broadcast log.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchAlertsData}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
            <span>Sync Alerts</span>
          </button>

          {incidents.length > 0 && (
            <button
              onClick={() => {
                setSelectedIncidentForAlert(incidents[0].id);
                setIsApproveModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Dispatch Alert</span>
            </button>
          )}
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={fetchAlertsData} />}

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search alerts, incident code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-maroon-800 text-xs w-72 shadow-xs"
          />
        </div>

        <div className="text-xs text-slate-600">
          Dispatched Alerts: <strong className="text-slate-900 font-bold">{filteredAlerts.length}</strong>
        </div>
      </div>

      {/* Alerts Feed */}
      {isLoading ? (
        <LoadingState message="Fetching dispatched emergency alerts..." />
      ) : filteredAlerts.length === 0 ? (
        <EmptyState
          title="No emergency alerts dispatched"
          message="No broadcast alerts have been issued yet. Authorized disaster notifications will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  <span className="font-bold text-xs text-slate-900">
                    {alert.title}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                    alert.alert_level === 'EMERGENCY'
                      ? 'bg-red-50 text-red-800 border-red-200'
                      : alert.alert_level === 'WARNING'
                      ? 'bg-orange-50 text-orange-800 border-orange-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {alert.alert_level}
                </span>
              </div>

              <div className="text-xs text-slate-700 font-sans bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                "{alert.message}"
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-500">
                <div className="flex justify-between">
                  <span>Target Incident:</span>
                  <button
                    onClick={() => navigate(`/incidents/${alert.incident_code}`)}
                    className="text-maroon-800 font-bold hover:underline"
                  >
                    {alert.incident_code} →
                  </button>
                </div>
                <div className="flex justify-between">
                  <span>Authorized By:</span>
                  <span className="text-slate-900 font-semibold">{alert.approved_by_email || 'Chief Disaster Officer'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dispatched:</span>
                  <span className="text-slate-700">{formatDate(alert.approved_at)}</span>
                </div>
              </div>

              {/* Recipient Channels */}
              {alert.recipients && alert.recipients.length > 0 && (
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                    Recipients ({alert.recipients.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {alert.recipients.map((rec) => (
                      <span
                        key={rec.id}
                        className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-700"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                        <span>{rec.recipient_name}</span>
                        <span className="text-slate-400">({rec.channel})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Dispatch Modal */}
      {selectedIncidentForAlert && (
        <ApproveAlertModal
          isOpen={isApproveModalOpen}
          onClose={() => {
            setIsApproveModalOpen(false);
            setSelectedIncidentForAlert(null);
          }}
          incidentId={selectedIncidentForAlert}
          onSuccess={fetchAlertsData}
        />
      )}
    </div>
  );
};

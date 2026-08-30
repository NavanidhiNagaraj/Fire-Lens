import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { incidentsApi } from '../api/incidents';
import { reportsApi } from '../api/reports';
import { useAuth } from '../context/AuthContext';
import { FieldReportResponse } from '../types/report';
import { IncidentListItem } from '../types/incident';
import { SubmitReportModal } from '../components/incident/SubmitReportModal';
import { VerifyReportModal } from '../components/verification/VerifyReportModal';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { formatDate, formatTimeAgo } from '../utils/formatters';
import {
  FileCheck2,
  Camera,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';

export const FieldReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const [incidents, setIncidents] = useState<IncidentListItem[]>([]);
  const [allReports, setAllReports] = useState<FieldReportResponse[]>([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>('');
  const [selectedReportForVerify, setSelectedReportForVerify] = useState<FieldReportResponse | null>(null);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState<boolean>(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReportsData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const incRes = await incidentsApi.listIncidents({ limit: 50 });
      setIncidents(incRes.incidents);

      const reportPromises = incRes.incidents.map((inc: IncidentListItem) =>
        reportsApi.getIncidentReports(inc.id).catch(() => [])
      );
      const reportArrays = await Promise.all(reportPromises);
      const combined = reportArrays.flat();
      setAllReports(combined);

      if (incRes.incidents.length > 0 && !selectedIncidentId) {
        setSelectedIncidentId(incRes.incidents[0].id);
      }
    } catch (err: any) {
      console.error('Failed to load field reports', err);
      setError('Could not retrieve field observation reports.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedIncidentId]);

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  const filteredReports = allReports.filter((r) => {
    if (statusFilter && r.verification_status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        r.reporter_name.toLowerCase().includes(q) ||
        r.incident_code.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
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
            <span className="text-maroon-800">FIELD OBSERVATIONS & GROUND TRUTH</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Citizen, warden, and field responder observation logging with photographic evidence and verification.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={fetchReportsData}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 hover:text-maroon-800 transition-colors text-xs font-semibold shadow-xs disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-maroon-800' : ''}`} />
            <span>Sync Reports</span>
          </button>

          {incidents.length > 0 && (
            <button
              onClick={() => setIsSubmitModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold transition-colors shadow-sm"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Submit Ground Report</span>
            </button>
          )}
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={fetchReportsData} />}

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reports, reporter, text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-maroon-800 text-xs w-64 shadow-xs"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] font-medium">Verification:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending Audit</option>
              <option value="VERIFIED">Confirmed / Verified</option>
              <option value="REJECTED">Rejected (False Positive)</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-600">
          Ground Reports: <strong className="text-slate-900 font-bold">{filteredReports.length}</strong>
        </div>
      </div>

      {/* Reports Grid */}
      {isLoading ? (
        <LoadingState message="Fetching ground observations..." />
      ) : filteredReports.length === 0 ? (
        <EmptyState
          title="No ground reports found"
          message="No field observations submitted matching this filter. Click 'Submit Ground Report' to log ground-truth evidence."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReports.map((report) => {
            const isPending = report.verification_status === 'PENDING';
            const isVerified = report.verification_status === 'VERIFIED';
            const isRejected = report.verification_status === 'REJECTED';

            return (
              <div
                key={report.id}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                    <span className="font-bold text-xs text-maroon-800">
                      Report #{report.id} • {report.incident_code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                        isVerified
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : isRejected
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {report.verification_status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-800 font-semibold mb-1">
                    Observer: {report.reporter_name}
                  </div>

                  <p className="text-xs text-slate-600 font-sans leading-relaxed line-clamp-3 mb-2">
                    "{report.description}"
                  </p>

                  <div className="space-y-1 text-[11px] text-slate-500 p-2.5 rounded-lg bg-slate-50 border border-slate-100 mb-2">
                    <div className="flex justify-between font-mono">
                      <span>Coordinates:</span>
                      <span className="text-slate-800">{report.latitude.toFixed(4)}°, {report.longitude.toFixed(4)}°</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Observed:</span>
                      <span className="text-slate-800 font-medium">
                        {report.fire_visible ? 'Flames' : 'No Flames'} • {report.smoke_visible ? 'Smoke' : 'No Smoke'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Reported:</span>
                      <span className="text-slate-600">{formatTimeAgo(report.reported_at)}</span>
                    </div>
                  </div>

                  {report.photo_url && (
                    <div className="rounded-lg overflow-hidden border border-slate-200 h-32 w-full mb-2">
                      <img
                        src={`http://localhost:8000${report.photo_url}`}
                        alt="Ground Evidence"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => navigate(`/incidents/${report.incident_code}`)}
                    className="px-2.5 py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                  >
                    Inspect Incident
                  </button>

                  {isPending && (
                    <button
                      onClick={() => {
                        setSelectedReportForVerify(report);
                        setIsVerifyModalOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Audit / Verify</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submission Modal */}
      {selectedIncidentId && (
        <SubmitReportModal
          isOpen={isSubmitModalOpen}
          onClose={() => setIsSubmitModalOpen(false)}
          incidentId={selectedIncidentId}
          onSuccess={fetchReportsData}
        />
      )}

      {/* Verification Modal */}
      <VerifyReportModal
        isOpen={isVerifyModalOpen}
        onClose={() => {
          setIsVerifyModalOpen(false);
          setSelectedReportForVerify(null);
        }}
        report={selectedReportForVerify}
        onSuccess={fetchReportsData}
      />
    </div>
  );
};

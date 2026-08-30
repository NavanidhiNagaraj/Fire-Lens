import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { incidentsApi } from '../api/incidents';
import { reportsApi } from '../api/reports';
import { useAuth } from '../context/AuthContext';
import { IncidentDetailResponse } from '../types/incident';
import { NearbyAsset } from '../types/asset';
import { TimelineEvent } from '../types/timeline';
import { FieldReportResponse } from '../types/report';
import { RiskScoreGauge } from '../components/incident/RiskScoreGauge';
import { RiskFactorBreakdown } from '../components/incident/RiskFactorBreakdown';
import { WeatherCompassPanel } from '../components/incident/WeatherCompassPanel';
import { NearbyAssetList } from '../components/incident/NearbyAssetList';
import { AiAssessmentPanel } from '../components/incident/AiAssessmentPanel';
import { IncidentTimeline } from '../components/incident/IncidentTimeline';
import { ApproveAlertModal } from '../components/incident/ApproveAlertModal';
import { SubmitReportModal } from '../components/incident/SubmitReportModal';
import { VerifyReportModal } from '../components/verification/VerifyReportModal';
import { FireMap } from '../components/map/FireMap';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { formatCoords, formatDate, formatTimeAgo } from '../utils/formatters';
import {
  ShieldAlert,
  Flame,
  ArrowLeft,
  RefreshCw,
  BellRing,
  FileCheck2,
  Sparkles,
  MapPin,
  Clock,
  Layers,
  CheckCircle2,
  Camera,
} from 'lucide-react';

export const IncidentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { role } = useAuth();

  const [incident, setIncident] = useState<IncidentDetailResponse | null>(null);
  const [assets, setAssets] = useState<NearbyAsset[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [reports, setReports] = useState<FieldReportResponse[]>([]);
  const [selectedReportForVerify, setSelectedReportForVerify] = useState<FieldReportResponse | null>(null);

  const [isAlertModalOpen, setIsAlertModalOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'reports'>('overview');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Set tab from URL if present
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'timeline' || tabParam === 'reports') {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const fetchIncidentData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const [detailRes, assetsRes, timelineRes, reportsRes] = await Promise.all([
        incidentsApi.getIncidentDetail(id),
        incidentsApi.getIncidentAssets(id),
        incidentsApi.getIncidentTimeline(id),
        reportsApi.getIncidentReports(id),
      ]);

      setIncident(detailRes);
      setAssets(assetsRes.assets);
      setTimelineEvents(timelineRes.events);
      setReports(reportsRes);
    } catch (err: any) {
      console.error('Failed to load incident detail', err);
      setError(`Could not locate incident ${id}.`);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchIncidentData();
  }, [fetchIncidentData]);

  const handleRunAiAnalysis = async () => {
    if (!id) return;
    setIsAnalyzing(true);
    try {
      await incidentsApi.analyzeIncident(id);
      await fetchIncidentData();
    } catch (err) {
      console.error('Failed to re-run AI analysis', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-12">
        <LoadingState message={`Loading intelligence for incident ${id}...`} />
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="p-6">
        <ErrorState
          title="Incident Not Found"
          message={error || 'Failed to load incident intelligence.'}
          onRetry={fetchIncidentData}
        />
        <div className="mt-4 text-center">
          <button
            onClick={() => navigate('/incidents')}
            className="px-4 py-2 rounded-md bg-white border border-slate-300 text-slate-700 hover:text-slate-900 text-xs font-semibold shadow-xs"
          >
            ← Back to Incidents Directory
          </button>
        </div>
      </div>
    );
  }

  const nearestVillage = assets.find((a) => a.asset_type === 'VILLAGE');

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/incidents')}
            className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-xs"
            title="Back to Incidents"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                Incident {incident.id}
              </h1>
              <RiskBadge level={incident.risk_level} score={incident.risk_score} showScore={true} />
              <StatusBadge status={incident.status} />
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span>Location: <strong className="font-mono text-slate-700">{formatCoords(incident.location.latitude, incident.location.longitude)}</strong></span>
              <span>•</span>
              <span>Verification: <strong className="text-slate-700">{incident.verification_status.replace(/_/g, ' ')}</strong></span>
              <span>•</span>
              <span>Detected: <strong className="text-slate-700">{formatTimeAgo(incident.satellite.first_detected)}</strong></span>
            </div>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={fetchIncidentData}
            className="p-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors shadow-xs"
            title="Refresh Incident Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Submit Report Action */}
          <button
            onClick={() => setIsReportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors shadow-xs"
          >
            <Camera className="w-3.5 h-3.5 text-maroon-800" />
            <span>Log Ground Observation</span>
          </button>

          {/* Admin Alert Approval */}
          <button
            onClick={() => setIsAlertModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-bold transition-colors shadow-sm"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Issue Emergency Alert</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-0 text-xs">
        {[
          { id: 'overview', label: 'Intelligence Overview', icon: Layers },
          { id: 'timeline', label: `Audit Timeline (${timelineEvents.length})`, icon: Clock },
          { id: 'reports', label: `Field Reports (${reports.length})`, icon: FileCheck2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold transition-all ${
                isActive
                  ? 'border-maroon-800 text-maroon-900 bg-white rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Top Grid: Radial Risk Gauge + 5-Factor Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Risk Score Gauge Card */}
            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Overall Multi-Agent Threat Index
              </span>
              <RiskScoreGauge
                score={incident.risk_score}
                level={incident.risk_level}
                size="lg"
              />
              <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 w-full text-xs space-y-1 text-slate-600">
                <div className="flex justify-between">
                  <span>Satellite Source:</span>
                  <span className="text-slate-900 font-semibold">{incident.satellite.source}</span>
                </div>
                <div className="flex justify-between">
                  <span>Thermal Points:</span>
                  <span className="text-orange-600 font-bold font-mono">{incident.satellite.detections} VIIRS pts</span>
                </div>
              </div>
            </div>

            {/* Right: 5-Factor Risk Breakdown */}
            <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <RiskFactorBreakdown factors={incident.factors} />
            </div>
          </div>

          {/* AI Operational Assessment */}
          <AiAssessmentPanel
            explanation={incident.explanation}
            recommendedAction={incident.recommended_action}
            recommendedPriority={incident.recommended_priority}
            isAnalyzing={isAnalyzing}
            onRunAnalysis={handleRunAiAnalysis}
            lastAssessedAt={incident.updated_at}
          />

          {/* Weather & Wind Vector Panel */}
          <WeatherCompassPanel
            weather={incident.weather}
            nearestVillageName={nearestVillage?.name}
            nearestVillageBearing={nearestVillage?.bearing_deg}
          />

          {/* Map & Assets Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Map */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm h-[420px] flex flex-col">
              <div className="h-10 px-4 border-b border-slate-100 bg-white flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Incident Corridor & Perimeter Map</span>
                <span className="text-[11px] text-slate-500 font-normal">{assets.length} assets mapped</span>
              </div>
              <div className="flex-1 relative">
                <FireMap
                  incidents={[
                    {
                      id: incident.id,
                      db_id: incident.db_id,
                      center_latitude: incident.location.latitude,
                      center_longitude: incident.location.longitude,
                      detection_count: incident.satellite.detections,
                      total_frp: 142.5,
                      risk_score: incident.risk_score,
                      risk_level: incident.risk_level,
                      status: incident.status,
                      verification_status: incident.verification_status,
                      first_detected_at: incident.satellite.first_detected,
                      last_detected_at: incident.satellite.latest_detected,
                      is_demo: incident.is_demo,
                    },
                  ]}
                  assets={assets}
                  center={[incident.location.latitude, incident.location.longitude]}
                  zoom={12}
                  selectedIncidentId={incident.id}
                />
              </div>
            </div>

            {/* Nearby Assets List */}
            <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm overflow-y-auto max-h-[420px]">
              <NearbyAssetList assets={assets} />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Timeline */}
      {activeTab === 'timeline' && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <IncidentTimeline events={timelineEvents} />
        </div>
      )}

      {/* Tab 3: Field Reports */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              On-Ground Observations ({reports.length})
            </span>
            <button
              onClick={() => setIsReportModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-semibold transition-colors shadow-xs"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Submit Observation</span>
            </button>
          </div>

          {reports.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl bg-white text-slate-500 text-xs">
              No ground truth reports submitted yet for incident {incident.id}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="text-xs font-bold text-slate-900">
                      Report #{rep.id} • {rep.reporter_name}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                        rep.verification_status === 'VERIFIED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : rep.verification_status === 'REJECTED'
                          ? 'bg-red-50 text-red-800 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {rep.verification_status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 font-sans leading-relaxed">
                    "{rep.description}"
                  </p>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                    <span>Flames: <strong className={rep.fire_visible ? 'text-orange-600' : 'text-slate-600'}>{rep.fire_visible ? 'Yes' : 'No'}</strong></span>
                    <span>•</span>
                    <span>Smoke: <strong className={rep.smoke_visible ? 'text-orange-600' : 'text-slate-600'}>{rep.smoke_visible ? 'Yes' : 'No'}</strong></span>
                  </div>

                  {rep.photo_url && (
                    <div className="mt-2 rounded-lg overflow-hidden border border-slate-200 max-h-40">
                      <img
                        src={`http://localhost:8000${rep.photo_url}`}
                        alt="Evidence"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Verification Trigger if Pending and user is NGO/Admin */}
                  {rep.verification_status === 'PENDING' && (
                    <div className="pt-2 border-t border-slate-100 flex justify-end">
                      <button
                        onClick={() => {
                          setSelectedReportForVerify(rep);
                          setIsVerifyModalOpen(true);
                        }}
                        className="px-3 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold transition-colors"
                      >
                        Verify / Audit Report
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      <ApproveAlertModal
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        incidentId={incident.id}
        onSuccess={fetchIncidentData}
      />

      <SubmitReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        incidentId={incident.id}
        defaultLat={incident.location.latitude}
        defaultLon={incident.location.longitude}
        onSuccess={fetchIncidentData}
      />

      <VerifyReportModal
        isOpen={isVerifyModalOpen}
        onClose={() => {
          setIsVerifyModalOpen(false);
          setSelectedReportForVerify(null);
        }}
        report={selectedReportForVerify}
        onSuccess={fetchIncidentData}
      />
    </div>
  );
};

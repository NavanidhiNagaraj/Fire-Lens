import React, { useState, useEffect, useCallback } from 'react';
import { firesApi } from '../api/fires';
import { FireDetection } from '../types/fire';
import { FireMap } from '../components/map/FireMap';
import { FirmsHealthCard } from '../components/firms/FirmsHealthCard';
import { LoadingState } from '../components/common/LoadingState';
import { ErrorState } from '../components/common/ErrorState';
import { EmptyState } from '../components/common/EmptyState';
import { formatCoords, formatDate, formatTimeAgo } from '../utils/formatters';
import {
  Satellite,
  Search,
  Clock,
  RefreshCw,
  Layers,
  Flame,
} from 'lucide-react';

export const LiveDetectionsPage: React.FC = () => {
  const [detections, setDetections] = useState<FireDetection[]>([]);
  const [lookbackHours, setLookbackHours] = useState<number>(24);
  const [confidenceFilter, setConfidenceFilter] = useState<string>('');
  const [satelliteFilter, setSatelliteFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetections = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await firesApi.getFireDetections({
        lookback_hours: lookbackHours,
        min_confidence: confidenceFilter || undefined,
        limit: 200,
      });
      setDetections(res.detections);
    } catch (err: any) {
      console.error('Failed to fetch fire detections', err);
      setError('Could not load satellite fire detections from FIRMS API.');
    } finally {
      setIsLoading(false);
    }
  }, [lookbackHours, confidenceFilter]);

  useEffect(() => {
    fetchDetections();
  }, [fetchDetections]);

  // Filter detections based on client-side search / satellite
  const filteredDetections = detections.filter((d) => {
    if (satelliteFilter && !d.satellite.toLowerCase().includes(satelliteFilter.toLowerCase())) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchCoord = `${d.latitude},${d.longitude}`.includes(q);
      const matchSat = d.satellite.toLowerCase().includes(q);
      const matchInst = d.instrument.toLowerCase().includes(q);
      return matchCoord || matchSat || matchInst;
    }
    return true;
  });

  const mapCenter: [number, number] =
    detections.length > 0
      ? [detections[0].latitude, detections[0].longitude]
      : [11.6521, 76.6214];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="text-maroon-800">LIVE SATELLITE DETECTIONS</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Near-real-time VIIRS 375m & MODIS 1km thermal anomaly observations from NASA FIRMS.
          </p>
        </div>

        {/* Lookback Window Selector */}
        <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200 shadow-xs self-start sm:self-auto">
          <Clock className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
          <span className="text-[11px] text-slate-500 font-semibold mr-1">Window:</span>
          {[3, 6, 12, 24, 48, 72].map((hours) => (
            <button
              key={hours}
              onClick={() => setLookbackHours(hours)}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                lookbackHours === hours
                  ? 'bg-maroon-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {hours}h
            </button>
          ))}
        </div>
      </div>

      {/* NASA FIRMS Health Card */}
      <FirmsHealthCard />

      {error && <ErrorState message={error} onRetry={fetchDetections} />}

      {/* Compact Filters Bar */}
      <div className="p-3 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search satellite, coords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 focus:outline-none focus:border-maroon-800 text-xs w-52 shadow-xs"
            />
          </div>

          {/* Confidence Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] font-medium">Confidence:</span>
            <select
              value={confidenceFilter}
              onChange={(e) => setConfidenceFilter(e.target.value)}
              className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
            >
              <option value="">All Levels</option>
              <option value="high">High Confidence</option>
              <option value="nominal">Nominal</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Satellite Instrument Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px] font-medium">Satellite:</span>
            <select
              value={satelliteFilter}
              onChange={(e) => setSatelliteFilter(e.target.value)}
              className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-maroon-800 text-xs cursor-pointer shadow-xs"
            >
              <option value="">All Satellites</option>
              <option value="NOAA-20">NOAA-20 (VIIRS)</option>
              <option value="NOAA-21">NOAA-21 (VIIRS)</option>
              <option value="Suomi-NPP">Suomi-NPP (VIIRS)</option>
              <option value="Terra">Terra (MODIS)</option>
              <option value="Aqua">Aqua (MODIS)</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-600">
          Showing <strong className="text-slate-900 font-bold">{filteredDetections.length}</strong> thermal observations
        </div>
      </div>

      {/* Split View: Map + Telemetry Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Map */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm h-[480px] lg:h-[580px] flex flex-col">
          <div className="h-10 px-4 border-b border-slate-100 bg-white flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Observation Map
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              {filteredDetections.length} points
            </span>
          </div>
          <div className="flex-1 relative">
            <FireMap
              detections={filteredDetections}
              center={mapCenter}
              zoom={10}
              showAssets={false}
            />
          </div>
        </div>

        {/* Right Table */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm flex flex-col h-[480px] lg:h-[580px]">
          <div className="h-10 px-4 border-b border-slate-100 bg-white flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Observation Records Log
            </span>
            <span className="text-[11px] text-slate-500">VIIRS I-Band 375m</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <LoadingState message="Loading satellite observations..." />
            ) : filteredDetections.length === 0 ? (
              <EmptyState
                title="No active wildfire detections"
                message="No satellite observations found for the specified lookback window."
              />
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">Acquired</th>
                    <th className="py-2.5 px-3">Coordinates</th>
                    <th className="py-2.5 px-3">Satellite</th>
                    <th className="py-2.5 px-3">Confidence</th>
                    <th className="py-2.5 px-3 text-right">FRP (MW)</th>
                    <th className="py-2.5 px-3 text-right">Temp (K)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {filteredDetections.map((det) => (
                    <tr
                      key={det.id}
                      className="hover:bg-slate-50 transition-colors text-slate-700"
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-medium text-slate-900">
                          {formatTimeAgo(det.acquisition_timestamp)}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {det.acq_date} {det.acq_time}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-slate-600">
                        {formatCoords(det.latitude, det.longitude)}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="text-slate-900 font-medium">{det.satellite}</div>
                        <div className="text-[10px] text-slate-500">{det.instrument} • {det.daynight === 'D' ? 'Day' : 'Night'}</div>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            det.confidence === 'high' || det.confidence === 'h'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {det.confidence || 'Nominal'}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono font-bold text-orange-600">
                        {det.frp !== undefined && det.frp !== null ? `${det.frp.toFixed(1)}` : '—'}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap font-mono text-slate-600">
                        {det.brightness !== undefined && det.brightness !== null ? `${det.brightness.toFixed(1)}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

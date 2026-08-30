import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { FireDetection } from '../../types/fire';
import { IncidentListItem } from '../../types/incident';
import { NearbyAsset } from '../../types/asset';
import { getRiskColorClass, formatCoords, formatTimeAgo } from '../../utils/formatters';
import { Flame, ShieldAlert, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FireMapProps {
  incidents?: IncidentListItem[];
  detections?: FireDetection[];
  assets?: NearbyAsset[];
  center?: [number, number];
  zoom?: number;
  selectedIncidentId?: string | null;
  onSelectIncident?: (incident: IncidentListItem) => void;
  className?: string;
  showDetections?: boolean;
  showAssets?: boolean;
}

// Controller component to smoothly adjust center and zoom
const MapViewController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center, zoom, map]);
  return null;
};

export const FireMap: React.FC<FireMapProps> = ({
  incidents = [],
  detections = [],
  assets = [],
  center = [11.6521, 76.6214], // Default Nilgiris / Bandipur boundary
  zoom = 10,
  selectedIncidentId,
  onSelectIncident,
  className = 'h-full w-full',
  showDetections = true,
  showAssets = true,
}) => {
  const navigate = useNavigate();

  // Create Custom Clean Marker for Incidents
  const createIncidentIcon = (inc: IncidentListItem) => {
    const isSelected = selectedIncidentId === inc.id;
    const isCritical = inc.risk_level === 'CRITICAL';
    const isHigh = inc.risk_level === 'HIGH';
    const isMedium = inc.risk_level === 'MEDIUM';

    let colorHex = '#16a34a'; // Low
    if (isCritical) colorHex = '#dc2626';
    else if (isHigh) colorHex = '#ea580c';
    else if (isMedium) colorHex = '#d97706';

    const html = `
      <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2 cursor-pointer">
        ${
          isCritical
            ? `<div class="absolute w-8 h-8 rounded-full bg-red-500/25 animate-ping"></div>`
            : ''
        }
        <div class="w-7 h-7 rounded-full bg-white border-2 flex items-center justify-center shadow-md transition-transform hover:scale-110 ${
          isSelected ? 'ring-3 ring-maroon-800 scale-110' : ''
        }" style="border-color: ${colorHex};">
          <div class="w-3.5 h-3.5 rounded-full" style="background-color: ${colorHex};"></div>
        </div>
        <div class="absolute -bottom-5 px-1.5 py-0.5 rounded bg-white/95 border border-slate-300 text-[10px] font-mono text-slate-800 font-bold whitespace-nowrap shadow-sm">
          ${inc.id}
        </div>
      </div>
    `;

    return L.divIcon({
      className: 'custom-incident-marker',
      html,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
  };

  // Create Custom Clean Marker for Satellite Detections
  const createDetectionIcon = (det: FireDetection) => {
    const isHighConf = det.confidence === 'high' || det.confidence === 'h';
    const frp = det.frp || 10;
    const size = Math.min(16, Math.max(8, Math.round(frp / 10)));

    const html = `
      <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2 cursor-pointer group">
        <div class="rounded-full ${isHighConf ? 'bg-red-500/30' : 'bg-orange-500/30'}" style="width: ${size + 6}px; height: ${size + 6}px;"></div>
        <div class="absolute rounded-full ${isHighConf ? 'bg-red-600' : 'bg-orange-500'} shadow-sm" style="width: ${size}px; height: ${size}px;"></div>
      </div>
    `;

    return L.divIcon({
      className: 'custom-detection-marker',
      html,
      iconSize: [size + 6, size + 6],
      iconAnchor: [(size + 6) / 2, (size + 6) / 2],
    });
  };

  // Create Custom Clean Marker for Nearby Assets
  const createAssetIcon = (asset: NearbyAsset) => {
    const isThreatened = asset.is_threatened;
    let label = '📍';
    if (asset.asset_type === 'VILLAGE') label = '🏘️';
    else if (asset.asset_type === 'HOSPITAL') label = '🏥';
    else if (asset.asset_type === 'SCHOOL') label = '🏫';
    else if (asset.asset_type === 'ROAD') label = '🛣️';
    else if (asset.asset_type === 'FOREST') label = '🌲';

    const html = `
      <div class="relative flex items-center justify-center -translate-x-1/2 -translate-y-1/2 cursor-pointer group">
        <div class="w-6 h-6 rounded-md bg-white border ${isThreatened ? 'border-red-400 text-red-600 shadow-sm' : 'border-slate-300 text-slate-700 shadow-sm'} flex items-center justify-center text-xs group-hover:scale-125 transition-transform">
          <span>${label}</span>
        </div>
      </div>
    `;

    return L.divIcon({
      className: 'custom-asset-marker',
      html,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
  };

  return (
    <div className={`relative ${className} bg-slate-100 rounded-lg overflow-hidden border border-slate-200`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <MapViewController center={center} zoom={zoom} />

        {/* Reliable, Public OpenStreetMap Light World Tiles (No API Key Required) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Nearby Assets */}
        {showAssets &&
          assets.map((asset) => (
            <Marker
              key={`asset-${asset.id}`}
              position={[asset.latitude, asset.longitude]}
              icon={createAssetIcon(asset)}
            >
              <Popup>
                <div className="p-3 text-xs bg-white text-slate-800 min-w-[200px]">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 mb-2">
                    <span className="font-bold text-maroon-800">{asset.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        asset.is_threatened
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {asset.is_threatened ? 'Threatened' : 'Buffer'}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex justify-between">
                      <span>Type:</span>
                      <span className="text-slate-900 font-medium">{asset.asset_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Distance:</span>
                      <span className="text-slate-900 font-medium">{asset.distance_km.toFixed(1)} km</span>
                    </div>
                    {asset.bearing_deg !== null && asset.bearing_deg !== undefined && (
                      <div className="flex justify-between">
                        <span>Bearing:</span>
                        <span className="text-slate-900 font-medium">{asset.bearing_deg.toFixed(1)}°</span>
                      </div>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Satellite Fire Detections */}
        {showDetections &&
          detections.map((det) => (
            <Marker
              key={`det-${det.id}`}
              position={[det.latitude, det.longitude]}
              icon={createDetectionIcon(det)}
            >
              <Popup>
                <div className="p-3 text-xs bg-white text-slate-800 min-w-[220px]">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 mb-2">
                    <span className="font-bold text-maroon-800 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-orange-600" />
                      Satellite Detection
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                      {det.confidence || 'Nominal'}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div className="flex justify-between">
                      <span>Satellite:</span>
                      <span className="text-slate-900 font-medium">{det.satellite} ({det.instrument})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>FRP (Intensity):</span>
                      <span className="text-orange-700 font-bold">{det.frp ? `${det.frp.toFixed(1)} MW` : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Acquired:</span>
                      <span className="text-slate-900">{formatTimeAgo(det.acquisition_timestamp)}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-100 text-[10px] font-mono text-slate-500">
                      <span>Coords:</span>
                      <span>{formatCoords(det.latitude, det.longitude)}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

        {/* Fire Incidents */}
        {incidents.map((inc) => (
          <React.Fragment key={`inc-${inc.id}`}>
            <Marker
              position={[inc.center_latitude, inc.center_longitude]}
              icon={createIncidentIcon(inc)}
              eventHandlers={{
                click: () => onSelectIncident && onSelectIncident(inc),
              }}
            >
              <Popup>
                <div className="p-3.5 text-xs bg-white text-slate-800 min-w-[230px]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-red-600" />
                      {inc.id}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        getRiskColorClass(inc.risk_level).badge
                      }`}
                    >
                      {inc.risk_level} ({inc.risk_score.toFixed(0)})
                    </span>
                  </div>

                  <div className="space-y-1.5 text-[11px] text-slate-600 mb-3">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-slate-900 font-semibold">{inc.status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Verification:</span>
                      <span className="text-slate-900">{inc.verification_status.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Detections:</span>
                      <span className="text-orange-600 font-bold">{inc.detection_count} points</span>
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-100">
                      <span>Location:</span>
                      <span>{formatCoords(inc.center_latitude, inc.center_longitude)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/incidents/${inc.id}`)}
                    className="w-full py-1.5 px-3 rounded bg-maroon-800 hover:bg-maroon-900 text-white text-xs font-semibold text-center transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <span>View Incident Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </Popup>
            </Marker>

            {/* Subtle perimeter ring */}
            <Circle
              center={[inc.center_latitude, inc.center_longitude]}
              radius={1800}
              pathOptions={{
                color: inc.risk_level === 'CRITICAL' ? '#dc2626' : '#ea580c',
                fillColor: inc.risk_level === 'CRITICAL' ? '#dc2626' : '#ea580c',
                fillOpacity: 0.05,
                weight: 1.5,
                dashArray: '4 4',
              }}
            />
          </React.Fragment>
        ))}
      </MapContainer>

      {/* Small, Clean, Non-Intrusive Corner Legend */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg p-2.5 shadow-md text-xs select-none">
        <div className="font-bold text-slate-800 text-[11px] mb-1.5 tracking-wide">
          FIRELENS MAP
        </div>
        <div className="space-y-1 text-[11px] text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-600" />
            <span>Critical</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <span>High</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Medium</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span>Low</span>
          </div>
        </div>
      </div>
    </div>
  );
};

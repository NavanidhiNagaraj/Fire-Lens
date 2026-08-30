import React from 'react';
import { NearbyAsset } from '../../types/asset';
import { MapPin, AlertTriangle, ShieldCheck } from 'lucide-react';

interface NearbyAssetListProps {
  assets: NearbyAsset[];
}

export const NearbyAssetList: React.FC<NearbyAssetListProps> = ({ assets }) => {
  const threatenedCount = assets.filter((a) => a.is_threatened).length;

  return (
    <div className="space-y-3 select-none">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
        <div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Nearby Critical Assets ({assets.length})
          </h4>
          <span className="text-[11px] text-slate-500">Threat Radius ≤ 15 km</span>
        </div>

        {threatenedCount > 0 ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 uppercase">
            {threatenedCount} Threatened
          </span>
        ) : (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
            Perimeter Secure
          </span>
        )}
      </div>

      {assets.length === 0 ? (
        <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg bg-slate-50">
          No critical settlements or infrastructure identified in 15 km radius.
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {assets.map((asset) => {
            const isThreatened = asset.is_threatened;

            return (
              <div
                key={asset.id}
                className={`p-2.5 rounded-lg border text-xs transition-colors flex items-center justify-between gap-3 ${
                  isThreatened
                    ? 'bg-red-50/50 border-red-200'
                    : 'bg-slate-50/70 border-slate-200/80 hover:bg-slate-100/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-md flex items-center justify-center text-xs flex-shrink-0 ${
                      isThreatened
                        ? 'bg-red-100 text-red-700 font-bold'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}
                  >
                    {asset.asset_type === 'VILLAGE'
                      ? '🏘️'
                      : asset.asset_type === 'HOSPITAL'
                      ? '🏥'
                      : asset.asset_type === 'SCHOOL'
                      ? '🏫'
                      : '📍'}
                  </div>

                  <div className="truncate">
                    <div className="font-semibold text-slate-800 truncate flex items-center gap-1.5">
                      <span>{asset.name}</span>
                      {isThreatened && (
                        <AlertTriangle className="w-3 h-3 text-red-600 flex-shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {asset.asset_type}
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0 font-mono">
                  <div className="font-bold text-slate-800 text-xs">
                    {asset.distance_km.toFixed(1)} km
                  </div>
                  {asset.bearing_deg !== null && asset.bearing_deg !== undefined && (
                    <div className="text-[10px] text-slate-400">
                      {asset.bearing_deg.toFixed(0)}°
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

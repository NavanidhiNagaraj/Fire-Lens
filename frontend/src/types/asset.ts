export type AssetType = 'VILLAGE' | 'HOSPITAL' | 'SCHOOL' | 'ROAD' | 'FOREST' | 'POWER_STATION' | string;

export interface NearbyAsset {
  id: number;
  asset_type: AssetType;
  name: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  bearing_deg?: number | null;
  is_threatened: boolean;
  created_at: string;
}

export interface AssetListResponse {
  incident_id: number;
  incident_code: string;
  total_assets: number;
  assets: NearbyAsset[];
}

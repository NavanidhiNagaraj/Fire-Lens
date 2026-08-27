from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class NearbyAssetSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    asset_type: str
    name: str
    latitude: float
    longitude: float
    distance_km: float
    bearing_deg: Optional[float] = None
    is_threatened: bool
    created_at: datetime

class AssetListResponse(BaseModel):
    incident_id: int
    incident_code: str
    total_assets: int
    assets: List[NearbyAssetSchema]

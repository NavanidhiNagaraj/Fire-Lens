export interface WeatherData {
  temperature: number;
  humidity: number;
  precipitation?: number;
  wind_speed: number;
  wind_direction: number;
  weather_code?: number | null;
  forecast_summary?: string | null;
  recorded_at?: string | null;
}

export interface WindAnalysis {
  wind_speed_kmh: number;
  wind_direction_deg: number;
  bearing_to_nearest_village?: number | null;
  angular_difference_deg?: number | null;
  is_blowing_toward_village: boolean;
  wind_risk_score: number;
}

import React from 'react';
import { WeatherData } from '../../types/weather';
import { Wind, Droplets, Thermometer, Compass, AlertTriangle } from 'lucide-react';

interface WeatherCompassPanelProps {
  weather?: WeatherData | null;
  nearestVillageName?: string;
  nearestVillageBearing?: number | null;
}

export const WeatherCompassPanel: React.FC<WeatherCompassPanelProps> = ({
  weather,
  nearestVillageName,
  nearestVillageBearing,
}) => {
  const windDir = weather?.wind_direction ?? 0;
  const windSpeed = weather?.wind_speed ?? 0;
  const temp = weather?.temperature ?? 0;
  const humidity = weather?.humidity ?? 0;

  // Cardinal direction calculation
  const getCardinal = (deg: number) => {
    const val = Math.floor((deg / 22.5) + 0.5);
    const arr = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return arr[val % 16];
  };

  const cardinal = getCardinal(windDir);

  // Calculate alignment between wind direction and nearest threatened village
  let isAligned = false;
  let diffDeg = 0;
  if (nearestVillageBearing !== undefined && nearestVillageBearing !== null) {
    diffDeg = Math.abs(windDir - nearestVillageBearing);
    if (diffDeg > 180) diffDeg = 360 - diffDeg;
    isAligned = diffDeg <= 45;
  }

  return (
    <div className="p-4 rounded-xl border border-slate-200/80 bg-white shadow-sm select-none">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-sky-50 text-sky-700">
            <Compass className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Meteorological & Wind Vector Telemetry
          </h4>
        </div>
        <span className="text-[11px] text-slate-400">Open-Meteo API</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left: Weather Metrics */}
        <div className="md:col-span-7 grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-1">
              <Thermometer className="w-3.5 h-3.5 text-orange-500" />
              <span>Temperature</span>
            </div>
            <div className="text-base font-bold text-slate-900 font-mono">
              {temp.toFixed(1)}°C
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-1">
              <Droplets className="w-3.5 h-3.5 text-sky-500" />
              <span>Humidity</span>
            </div>
            <div className="text-base font-bold text-slate-900 font-mono">
              {humidity.toFixed(0)}%
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-1">
              <Wind className="w-3.5 h-3.5 text-slate-500" />
              <span>Wind Speed</span>
            </div>
            <div className="text-base font-bold text-slate-900 font-mono">
              {windSpeed.toFixed(1)} <span className="text-xs font-normal text-slate-500">km/h</span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
            <div className="flex items-center gap-1.5 text-slate-500 mb-1">
              <Compass className="w-3.5 h-3.5 text-maroon-700" />
              <span>Wind Direction</span>
            </div>
            <div className="text-base font-bold text-slate-900 font-mono">
              {windDir.toFixed(0)}° <span className="text-xs font-normal text-slate-500">{cardinal}</span>
            </div>
          </div>
        </div>

        {/* Right: Tactical Compass Gauge */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-2 rounded-lg bg-slate-50 border border-slate-100">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Dial Ring */}
            <div className="absolute inset-0 rounded-full border border-slate-300 bg-white shadow-sm flex items-center justify-center">
              <span className="absolute top-1 text-[9px] font-bold text-slate-400">N</span>
              <span className="absolute right-1 text-[9px] font-bold text-slate-400">E</span>
              <span className="absolute bottom-1 text-[9px] font-bold text-slate-400">S</span>
              <span className="absolute left-1 text-[9px] font-bold text-slate-400">W</span>
            </div>

            {/* Village Direction Indicator (if present) */}
            {nearestVillageBearing !== undefined && nearestVillageBearing !== null && (
              <div
                className="absolute w-full h-full flex items-center justify-center pointer-events-none"
                style={{ transform: `rotate(${nearestVillageBearing}deg)` }}
              >
                <div className="h-full w-0.5 relative flex flex-col items-center justify-start">
                  <div className="w-2 h-2 rounded-full bg-slate-900 -mt-1 shadow-sm" title="Nearest Settlement" />
                </div>
              </div>
            )}

            {/* Wind Vector Needle */}
            <div
              className="absolute w-full h-full flex items-center justify-center transition-transform duration-700 pointer-events-none"
              style={{ transform: `rotate(${windDir}deg)` }}
            >
              <div className="h-full w-1 relative flex flex-col items-center justify-start">
                <div className="w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[10px] border-b-red-600 -mt-2" />
                <div className="w-0.5 h-1/2 bg-red-500" />
              </div>
            </div>

            {/* Center Pivot */}
            <div className="w-3 h-3 rounded-full bg-slate-800 border-2 border-white shadow z-10" />
          </div>

          <div className="text-[10px] text-slate-500 font-medium mt-2 text-center">
            Wind blowing to <strong className="text-slate-800">{windDir.toFixed(0)}° ({cardinal})</strong>
          </div>
        </div>
      </div>

      {/* Wind-Settlement Vector Warning */}
      {isAligned && nearestVillageName && (
        <div className="mt-3 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong>High Vector Alignment Threat:</strong> Wind is driving wildfire directly toward{' '}
            <span className="font-bold underline">{nearestVillageName}</span> (Bearing {nearestVillageBearing?.toFixed(0)}°, difference {diffDeg.toFixed(0)}°).
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import {
  Sunrise,
  Sunset,
  Eye,
  Thermometer,
  Cloud,
  Wind,
  Compass,
} from 'lucide-react';
import { ForecastData, UnitSystem } from '../types/weather';
import {
  formatTemp,
  formatTimeStr,
  formatWindSpeed,
  getWindDirectionLabel,
} from '../utils/formatters';

interface WeatherDetailsGridProps {
  data: ForecastData;
  unitSystem: UnitSystem;
}

export const WeatherDetailsGrid: React.FC<WeatherDetailsGridProps> = ({
  data,
  unitSystem,
}) => {
  const { current, daily, hourly } = data;
  const today = daily[0];
  const currentHour = hourly[0];

  const visibilityKm = currentHour?.visibility ? (currentHour.visibility / 1000).toFixed(1) : '10.0';
  const dewPoint = currentHour?.dewPoint ?? (current.temperature - ((100 - current.relativeHumidity) / 5));

  return (
    <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 transition-all space-y-4">
      <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Atmospheric Conditions
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Detailed metrics and sun positions
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Sun Position Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border border-amber-200/60 dark:border-amber-900/40 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-200 uppercase tracking-wider">
            <span>Sun Cycle</span>
            <Sunrise className="w-4 h-4 text-amber-500" />
          </div>

          <div className="my-3 grid grid-cols-2 gap-2 text-center">
            <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-amber-200/50 dark:border-amber-800/40">
              <Sunrise className="w-5 h-5 text-amber-500 mx-auto mb-1" />
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Sunrise</div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatTimeStr(today?.sunrise)}
              </div>
            </div>

            <div className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-amber-200/50 dark:border-amber-800/40">
              <Sunset className="w-5 h-5 text-orange-500 mx-auto mb-1" />
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Sunset</div>
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {formatTimeStr(today?.sunset)}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-amber-700 dark:text-amber-300/80 text-center font-medium">
            Natural daylight period today
          </div>
        </div>

        {/* Wind & Gusts Details */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Wind & Gusts
            </span>
            <Wind className="w-4 h-4 text-teal-500" />
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900 dark:text-slate-100">
              {formatWindSpeed(current.windSpeed, unitSystem)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
              <Compass className="w-3.5 h-3.5 text-teal-500" />
              Direction: <span className="font-semibold text-slate-700 dark:text-slate-300">{getWindDirectionLabel(current.windDirection)} ({current.windDirection}°)</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Peak Gusts Today:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {formatWindSpeed(today?.windGustsMax ?? current.windGusts, unitSystem)}
            </span>
          </div>
        </div>

        {/* Cloud Cover & Visibility */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Cloud Cover & Visibility
            </span>
            <Cloud className="w-4 h-4 text-sky-500" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-[11px] text-slate-400 font-medium">Cloudiness</div>
              <div className="text-xl font-black text-slate-900 dark:text-slate-100">
                {current.cloudCover}%
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                <Eye className="w-3 h-3 text-sky-500" />
                Visibility
              </div>
              <div className="text-xl font-black text-slate-900 dark:text-slate-100">
                {visibilityKm} km
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Dew Point:</span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {formatTemp(dewPoint, unitSystem)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

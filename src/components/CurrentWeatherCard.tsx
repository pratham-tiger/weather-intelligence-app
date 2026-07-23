import React from 'react';
import {
  MapPin,
  Wind,
  Droplets,
  Sun,
  Gauge,
  Cloud,
  Compass,
  Star,
  Clock,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { ForecastData, UnitSystem, LocationResult } from '../types/weather';
import { getWmoInfo } from '../utils/wmoCodes';
import {
  formatTemp,
  formatWindSpeed,
  getWindDirectionLabel,
  getUvCategory,
  formatTimeStr,
} from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  data: ForecastData;
  unitSystem: UnitSystem;
  onToggleUnit: () => void;
  isFavorite: boolean;
  onToggleFavorite: (loc: LocationResult) => void;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  data,
  unitSystem,
  onToggleUnit,
  isFavorite,
  onToggleFavorite,
}) => {
  const { current, location, daily } = data;
  const wmoInfo = getWmoInfo(current.weatherCode);
  const today = daily[0];
  const uvCat = getUvCategory(today?.uvIndexMax ?? 0);

  const locationSubtitle = [location.admin1, location.country]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 md:p-8 transition-all">
      {/* Background Ambient Gradient based on Weather Condition */}
      <div
        className={`absolute -top-24 -right-24 w-96 h-96 rounded-full bg-gradient-to-br ${wmoInfo.gradientBg} blur-3xl opacity-70 pointer-events-none`}
      />

      {/* Top Header: Location, Unit Toggle, Favorite Star */}
      <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-sky-500 shrink-0" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {location.name}
            </h1>
            <button
              type="button"
              onClick={() => onToggleFavorite(location)}
              className={`p-1.5 rounded-xl border transition-colors ${
                isFavorite
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
              }`}
              title={isFavorite ? 'Remove from saved locations' : 'Save to favorites'}
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
            </button>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-0.5 pl-7">
            {locationSubtitle || 'Global Region'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Unit Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={onToggleUnit}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                unitSystem === 'metric'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              °C, km/h
            </button>
            <button
              onClick={onToggleUnit}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                unitSystem === 'imperial'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              °F, mph
            </button>
          </div>
        </div>
      </div>

      {/* Hero Temperature & Condition Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center my-6 relative z-10">
        <div className="flex items-center gap-5">
          <div className="p-4 md:p-5 rounded-3xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-sky-500 dark:text-sky-400 shadow-inner">
            <WeatherIcon name={wmoInfo.iconName} className="w-16 h-16 md:w-20 md:h-20" />
          </div>
          <div>
            <div className="text-5xl md:text-6xl font-black tracking-tight text-slate-900 dark:text-white">
              {formatTemp(current.temperature, unitSystem)}
            </div>
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-3">
              <span>Feels like {formatTemp(current.apparentTemperature, unitSystem)}</span>
              {today && (
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-semibold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
                  <span className="flex items-center text-rose-500">
                    <ArrowUp className="w-3 h-3" />
                    {formatTemp(today.tempMax, unitSystem)}
                  </span>
                  <span className="flex items-center text-blue-500">
                    <ArrowDown className="w-3 h-3" />
                    {formatTemp(today.tempMin, unitSystem)}
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${wmoInfo.badgeBg}`}>
              {wmoInfo.badgeText}
            </span>
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Updated {formatTimeStr(current.time)}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            {wmoInfo.label}
          </h2>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {wmoInfo.description}
          </p>
        </div>
      </div>

      {/* Grid Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200/80 dark:border-slate-800/80 relative z-10">
        {/* Humidity */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
            <Droplets className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Humidity
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {current.relativeHumidity}%
            </div>
          </div>
        </div>

        {/* Wind Speed & Direction */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Wind
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1">
              <span>{formatWindSpeed(current.windSpeed, unitSystem)}</span>
              <span className="text-xs font-normal text-slate-400 flex items-center gap-0.5">
                <Compass className="w-3 h-3" />
                {getWindDirectionLabel(current.windDirection)}
              </span>
            </div>
          </div>
        </div>

        {/* UV Index */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <Sun className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Max UV Index
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <span>{(today?.uvIndexMax ?? 0).toFixed(1)}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold border ${uvCat.colorClass}`}>
                {uvCat.label}
              </span>
            </div>
          </div>
        </div>

        {/* Air Pressure */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/50 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Gauge className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Pressure
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {Math.round(current.surfacePressure)} hPa
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

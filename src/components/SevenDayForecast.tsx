import React, { useState } from 'react';
import {
  Calendar,
  Droplets,
  Sun,
  Wind,
  ChevronDown,
  ChevronUp,
  Sunrise,
  Sunset,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { DailyForecastDay, UnitSystem } from '../types/weather';
import { getWmoInfo } from '../utils/wmoCodes';
import {
  formatTemp,
  formatTempNum,
  formatWindSpeed,
  formatDateFull,
  formatTimeStr,
} from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface SevenDayForecastProps {
  daily: DailyForecastDay[];
  unitSystem: UnitSystem;
}

export const SevenDayForecast: React.FC<SevenDayForecastProps> = ({ daily, unitSystem }) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);

  // Compute absolute min and max for range bars across the 7 days
  const allMins = daily.map((d) => formatTempNum(d.tempMin, unitSystem));
  const allMaxs = daily.map((d) => formatTempNum(d.tempMax, unitSystem));
  const minTempGlobal = Math.min(...allMins);
  const maxTempGlobal = Math.max(...allMaxs);
  const totalTempRange = Math.max(maxTempGlobal - minTempGlobal, 1);

  const toggleExpand = (date: string) => {
    setExpandedDate((prev) => (prev === date ? null : date));
  };

  return (
    <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 transition-all space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              7-Day Forecast
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Extended outlook with temperature range & rain probability
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        {daily.map((day) => {
          const wmo = getWmoInfo(day.weatherCode);
          const isExpanded = expandedDate === day.date;
          const minT = formatTempNum(day.tempMin, unitSystem);
          const maxT = formatTempNum(day.tempMax, unitSystem);

          // Calculate percentage width and left offset for temperature bar
          const leftOffsetPct = Math.max(0, ((minT - minTempGlobal) / totalTempRange) * 100);
          const widthPct = Math.max(10, ((maxT - minT) / totalTempRange) * 100);

          return (
            <div
              key={day.date}
              className="rounded-2xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-hidden transition-all hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
            >
              {/* Main Summary Row */}
              <button
                onClick={() => toggleExpand(day.date)}
                className="w-full p-3.5 md:p-4 flex items-center justify-between gap-3 text-left focus:outline-none"
              >
                {/* Day & Date */}
                <div className="w-28 shrink-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {day.dayOfWeek}
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    {formatDateFull(day.date).split(',')[1] || day.date}
                  </div>
                </div>

                {/* Condition Icon & Label */}
                <div className="flex items-center gap-2.5 w-36 shrink-0">
                  <div className="p-1.5 rounded-xl bg-white dark:bg-slate-900 text-sky-500 shadow-sm border border-slate-200/60 dark:border-slate-800">
                    <WeatherIcon name={wmo.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                    {wmo.badgeText}
                  </span>
                </div>

                {/* Rain Probability Badge */}
                <div className="w-20 shrink-0 text-center">
                  {day.precipitationProbabilityMax > 0 ? (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                        day.precipitationProbabilityMax >= 50
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                          : 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300'
                      }`}
                    >
                      <Droplets className="w-3 h-3" />
                      {day.precipitationProbabilityMax}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">0% rain</span>
                  )}
                </div>

                {/* Temperature Range Bar */}
                <div className="hidden sm:flex items-center gap-3 flex-1 px-2">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-400 w-8 text-right">
                    {minT}°
                  </span>
                  <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                      style={{
                        left: `${leftOffsetPct}%`,
                        width: `${widthPct}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 w-8">
                    {maxT}°
                  </span>
                </div>

                {/* Expand Indicator */}
                <div className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {/* Mobile Temp Bar */}
              <div className="sm:hidden px-4 pb-3 flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300 border-t border-slate-200/40 dark:border-slate-800/40 pt-2">
                <span>Low: {formatTemp(day.tempMin, unitSystem)}</span>
                <span>High: {formatTemp(day.tempMax, unitSystem)}</span>
              </div>

              {/* Collapsible Detailed Breakdown */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-200/60 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center gap-2">
                    <Sunrise className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Sunrise</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {formatTimeStr(day.sunrise)}
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center gap-2">
                    <Sunset className="w-4 h-4 text-orange-500" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Sunset</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {formatTimeStr(day.sunset)}
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center gap-2">
                    <Wind className="w-4 h-4 text-teal-500" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Max Wind</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {formatWindSpeed(day.windSpeedMax, unitSystem)}
                      </div>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 flex items-center gap-2">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-[10px] text-slate-400 uppercase font-semibold">Max UV Index</div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {day.uvIndexMax.toFixed(1)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

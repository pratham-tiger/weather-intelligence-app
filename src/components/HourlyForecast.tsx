import React, { useState } from 'react';
import { Clock, Umbrella, Wind, Droplets } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { HourlyForecastHour, UnitSystem } from '../types/weather';
import { getWmoInfo } from '../utils/wmoCodes';
import { formatTempNum, formatWindSpeed } from '../utils/formatters';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastHour[];
  unitSystem: UnitSystem;
}

export const HourlyForecast: React.FC<HourlyForecastProps> = ({ hourly, unitSystem }) => {
  const [viewMode, setViewMode] = useState<'cards' | 'chart'>('cards');

  // Format data for chart
  const chartData = hourly.slice(0, 24).map((h) => ({
    time: h.hourLabel,
    temp: formatTempNum(h.temperature, unitSystem),
    precipProb: h.precipitationProbability,
    weatherCode: h.weatherCode,
  }));

  return (
    <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 transition-all space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Hourly Forecast
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              24-hour temperature and rain probability
            </p>
          </div>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
              viewMode === 'cards'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Cards
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
              viewMode === 'chart'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Chart
          </button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        /* Scrollable Cards Horizontal Strip */
        <div className="flex items-center gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800">
          {hourly.slice(0, 24).map((item, idx) => {
            const wmo = getWmoInfo(item.weatherCode);
            return (
              <div
                key={idx}
                className="flex-shrink-0 w-28 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/50 flex flex-col items-center text-center space-y-2 hover:bg-sky-50 dark:hover:bg-slate-800/80 transition-all hover:border-sky-300 dark:hover:border-sky-700 group"
              >
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                  {item.hourLabel}
                </span>

                <div className="p-2 rounded-xl bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm">
                  <WeatherIcon name={wmo.iconName} className="w-6 h-6" />
                </div>

                <div className="text-base font-black text-slate-900 dark:text-white">
                  {formatTempNum(item.temperature, unitSystem)}°
                </div>

                {/* Rain probability pill */}
                <div
                  className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    item.precipitationProbability >= 30
                      ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300'
                      : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
                  }`}
                >
                  <Droplets className="w-3 h-3" />
                  <span>{item.precipitationProbability}%</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Recharts Visual Curve */
        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="precipGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl text-xs space-y-1 border border-slate-700">
                        <div className="font-bold text-sky-400">{data.time}</div>
                        <div>Temperature: <span className="font-semibold">{data.temp}°</span></div>
                        <div>Rain Chance: <span className="font-semibold">{data.precipProb}%</span></div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                name="Temperature"
                stroke="#38bdf8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#tempGradient)"
              />
              <Area
                type="monotone"
                dataKey="precipProb"
                name="Rain %"
                stroke="#3b82f6"
                strokeWidth={2}
                strokeDasharray="3 3"
                fillOpacity={1}
                fill="url(#precipGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

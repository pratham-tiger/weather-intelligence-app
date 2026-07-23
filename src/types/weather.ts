export type UnitSystem = 'metric' | 'imperial';

export interface LocationResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  admin1?: string; // state / province
  admin2?: string;
  country?: string;
  population?: number;
  timezone?: string;
}

export interface WmoWeatherInfo {
  code: number;
  label: string;
  description: string;
  iconName: string;
  theme: 'sunny' | 'partly-cloudy' | 'cloudy' | 'foggy' | 'rainy' | 'snowy' | 'stormy';
  badgeBg: string;
  badgeText: string;
  gradientBg: string;
}

export interface CurrentWeatherData {
  time: string;
  temperature: number;
  apparentTemperature: number;
  isDay: boolean;
  weatherCode: number;
  relativeHumidity: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  cloudCover: number;
  surfacePressure: number;
  pressureMsl: number;
  windSpeed: number;
  windDirection: number;
  windGusts: number;
}

export interface DailyForecastDay {
  date: string;
  dayOfWeek: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  apparentTempMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  windGustsMax: number;
  windDirectionDominant: number;
}

export interface HourlyForecastHour {
  time: string;
  hourLabel: string;
  temperature: number;
  apparentTemperature: number;
  relativeHumidity: number;
  precipitationProbability: number;
  precipitation: number;
  weatherCode: number;
  cloudCover: number;
  windSpeed: number;
  uvIndex: number;
  isDay: boolean;
}

export interface ForecastData {
  location: LocationResult;
  current: CurrentWeatherData;
  daily: DailyForecastDay[];
  hourly: HourlyForecastHour[];
  timezone: string;
  elevation: number;
}

export interface PlanningInsight {
  type: 'umbrella' | 'clothing' | 'uv' | 'wind' | 'activity' | 'general';
  severity: 'info' | 'warning' | 'alert' | 'success';
  title: string;
  message: string;
  iconName: string;
  actionableText?: string;
}

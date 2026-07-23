import { ForecastData, LocationResult } from '../types/weather';

/**
 * Searches for locations matching a city name using Open-Meteo Geocoding API.
 */
export async function searchLocation(query: string): Promise<LocationResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=5&language=en&format=json`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding server error: ${response.status}`);
    }

    const data = await response.json();
    if (!data || !data.results || !Array.isArray(data.results) || data.results.length === 0) {
      return [];
    }

    return data.results.map((item: any) => ({
      id: item.id,
      name: item.name,
      latitude: item.latitude,
      longitude: item.longitude,
      elevation: item.elevation,
      country_code: item.country_code,
      admin1: item.admin1,
      admin2: item.admin2,
      country: item.country,
      population: item.population,
      timezone: item.timezone,
    }));
  } catch (error) {
    console.error('Error in searchLocation:', error);
    throw error;
  }
}

/**
 * Fetches current weather, 7-day forecast, and hourly forecast from Open-Meteo Forecast API.
 */
export async function fetchWeatherForecast(location: LocationResult): Promise<ForecastData> {
  const { latitude: lat, longitude: lon } = location;

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,rain_sum,showers_sum,snowfall_sum,precipitation_hours,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,surface_pressure,cloud_cover,visibility,wind_speed_10m,uv_index,is_day&timezone=auto`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API HTTP error: ${response.status}`);
    }

    const data = await response.json();
    if (!data || !data.current || !data.daily || !data.hourly) {
      throw new Error('Invalid weather data structure returned by server');
    }

    // Process Current Weather
    const current = {
      time: data.current.time,
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      isDay: Boolean(data.current.is_day),
      weatherCode: data.current.weather_code,
      relativeHumidity: data.current.relative_humidity_2m,
      precipitation: data.current.precipitation ?? 0,
      rain: data.current.rain ?? 0,
      showers: data.current.showers ?? 0,
      snowfall: data.current.snowfall ?? 0,
      cloudCover: data.current.cloud_cover ?? 0,
      surfacePressure: data.current.surface_pressure ?? 1013,
      pressureMsl: data.current.pressure_msl ?? 1013,
      windSpeed: data.current.wind_speed_10m ?? 0,
      windDirection: data.current.wind_direction_10m ?? 0,
      windGusts: data.current.wind_gusts_10m ?? 0,
    };

    // Process 7-day Daily Forecast
    const dailyDays = data.daily.time || [];
    const daily = dailyDays.map((dateStr: string, idx: number) => {
      const dateObj = new Date(dateStr + 'T00:00:00');
      const dayOfWeek = idx === 0 ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' });

      return {
        date: dateStr,
        dayOfWeek,
        weatherCode: data.daily.weather_code[idx] ?? 0,
        tempMax: data.daily.temperature_2m_max[idx] ?? 0,
        tempMin: data.daily.temperature_2m_min[idx] ?? 0,
        apparentTempMax: data.daily.apparent_temperature_max?.[idx] ?? 0,
        apparentTempMin: data.daily.apparent_temperature_min?.[idx] ?? 0,
        sunrise: data.daily.sunrise?.[idx] ?? '',
        sunset: data.daily.sunset?.[idx] ?? '',
        uvIndexMax: data.daily.uv_index_max?.[idx] ?? 0,
        precipitationSum: data.daily.precipitation_sum?.[idx] ?? 0,
        precipitationProbabilityMax: data.daily.precipitation_probability_max?.[idx] ?? 0,
        windSpeedMax: data.daily.wind_speed_10m_max?.[idx] ?? 0,
        windGustsMax: data.daily.wind_gusts_10m_max?.[idx] ?? 0,
        windDirectionDominant: data.daily.wind_direction_10m_dominant?.[idx] ?? 0,
      };
    });

    // Process Hourly Forecast (take current time onwards up to 48 hours)
    const hourlyTimes = data.hourly.time || [];
    const nowIso = new Date().toISOString().slice(0, 13); // "YYYY-MM-DDTHH"

    // Find closest starting index or default to current hour index
    let startIdx = hourlyTimes.findIndex((t: string) => t.startsWith(nowIso));
    if (startIdx === -1) {
      startIdx = 0;
    }

    const hourly = hourlyTimes.slice(startIdx, startIdx + 24).map((timeStr: string, i: number) => {
      const actualIdx = startIdx + i;
      const dateObj = new Date(timeStr);
      const hourLabel = dateObj.toLocaleTimeString('en-US', {
        hour: 'numeric',
        hour12: true,
      });

      return {
        time: timeStr,
        hourLabel: i === 0 ? 'Now' : hourLabel,
        temperature: data.hourly.temperature_2m[actualIdx] ?? 0,
        apparentTemperature: data.hourly.apparent_temperature?.[actualIdx] ?? 0,
        relativeHumidity: data.hourly.relative_humidity_2m?.[actualIdx] ?? 0,
        precipitationProbability: data.hourly.precipitation_probability?.[actualIdx] ?? 0,
        precipitation: data.hourly.precipitation?.[actualIdx] ?? 0,
        weatherCode: data.hourly.weather_code[actualIdx] ?? 0,
        cloudCover: data.hourly.cloud_cover?.[actualIdx] ?? 0,
        windSpeed: data.hourly.wind_speed_10m?.[actualIdx] ?? 0,
        uvIndex: data.hourly.uv_index?.[actualIdx] ?? 0,
        isDay: Boolean(data.hourly.is_day?.[actualIdx] ?? 1),
      };
    });

    return {
      location,
      current,
      daily,
      hourly,
      timezone: data.timezone || 'auto',
      elevation: data.elevation || 0,
    };
  } catch (error) {
    console.error('Error in fetchWeatherForecast:', error);
    throw error;
  }
}

/**
 * Reverse geocode latitude/longitude to a city name if geolocation is used.
 */
export async function reverseGeocode(lat: number, lon: number): Promise<LocationResult> {
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
    );
    if (res.ok) {
      const data = await res.json();
      const city = data.city || data.locality || data.principalSubdivision || 'Your Location';
      const country = data.countryName || '';
      return {
        id: Math.round(lat * 1000 + lon),
        name: city,
        latitude: lat,
        longitude: lon,
        country: country,
        admin1: data.principalSubdivision || '',
      };
    }
  } catch (e) {
    console.warn('Reverse geocode fallback used:', e);
  }

  // Generic fallback if reverse geocoding API fails
  return {
    id: Math.round(lat * 1000 + lon),
    name: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
    latitude: lat,
    longitude: lon,
    country: 'Current Location',
  };
}

import { UnitSystem } from '../types/weather';

export function formatTemp(tempC: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const tempF = Math.round((tempC * 9) / 5 + 32);
    return `${tempF}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatTempNum(tempC: number, unit: UnitSystem): number {
  if (unit === 'imperial') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function formatWindSpeed(speedKmh: number, unit: UnitSystem): string {
  if (unit === 'imperial') {
    const speedMph = Math.round(speedKmh * 0.621371);
    return `${speedMph} mph`;
  }
  return `${Math.round(speedKmh)} km/h`;
}

export function getWindDirectionLabel(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 45) % 8;
  return directions[index];
}

export function getUvCategory(uv: number): { label: string; colorClass: string } {
  if (uv < 3) {
    return { label: 'Low', colorClass: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200' };
  } else if (uv < 6) {
    return { label: 'Moderate', colorClass: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200' };
  } else if (uv < 8) {
    return { label: 'High', colorClass: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40 border-orange-200' };
  } else if (uv < 11) {
    return { label: 'Very High', colorClass: 'text-rose-500 bg-rose-50 dark:bg-rose-950/40 border-rose-200' };
  }
  return { label: 'Extreme', colorClass: 'text-purple-600 bg-purple-50 dark:bg-purple-950/40 border-purple-200' };
}

export function formatTimeStr(isoOrTimeStr: string): string {
  if (!isoOrTimeStr) return '--:--';
  try {
    const date = new Date(isoOrTimeStr);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch (e) {
    return isoOrTimeStr;
  }
}

export function formatDateFull(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}

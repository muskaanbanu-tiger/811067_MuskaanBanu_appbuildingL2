import type { TemperatureUnit } from '../types/weather';

export type WeatherIconKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'freezing-rain'
  | 'snow'
  | 'thunderstorm';

export interface WmoConditionInfo {
  label: string;
  shortLabel: string;
  icon: WeatherIconKind;
  isPrecipitation: boolean;
  isSevere: boolean;
}

const WMO_MAP: Record<number, WmoConditionInfo> = {
  0: { label: 'Clear sky', shortLabel: 'Clear', icon: 'clear', isPrecipitation: false, isSevere: false },
  1: { label: 'Mainly clear', shortLabel: 'Mostly Clear', icon: 'partly-cloudy', isPrecipitation: false, isSevere: false },
  2: { label: 'Partly cloudy', shortLabel: 'Partly Cloudy', icon: 'partly-cloudy', isPrecipitation: false, isSevere: false },
  3: { label: 'Overcast', shortLabel: 'Overcast', icon: 'cloudy', isPrecipitation: false, isSevere: false },
  45: { label: 'Fog', shortLabel: 'Fog', icon: 'fog', isPrecipitation: false, isSevere: false },
  48: { label: 'Depositing rime fog', shortLabel: 'Rime Fog', icon: 'fog', isPrecipitation: false, isSevere: false },
  51: { label: 'Light drizzle', shortLabel: 'Lt. Drizzle', icon: 'drizzle', isPrecipitation: true, isSevere: false },
  53: { label: 'Moderate drizzle', shortLabel: 'Drizzle', icon: 'drizzle', isPrecipitation: true, isSevere: false },
  55: { label: 'Dense drizzle', shortLabel: 'Heavy Drizzle', icon: 'drizzle', isPrecipitation: true, isSevere: false },
  56: { label: 'Light freezing drizzle', shortLabel: 'Frz. Drizzle', icon: 'freezing-rain', isPrecipitation: true, isSevere: true },
  57: { label: 'Dense freezing drizzle', shortLabel: 'Frz. Drizzle', icon: 'freezing-rain', isPrecipitation: true, isSevere: true },
  61: { label: 'Slight rain', shortLabel: 'Light Rain', icon: 'rain', isPrecipitation: true, isSevere: false },
  63: { label: 'Moderate rain', shortLabel: 'Rain', icon: 'rain', isPrecipitation: true, isSevere: false },
  65: { label: 'Heavy rain', shortLabel: 'Heavy Rain', icon: 'rain', isPrecipitation: true, isSevere: true },
  66: { label: 'Light freezing rain', shortLabel: 'Frz. Rain', icon: 'freezing-rain', isPrecipitation: true, isSevere: true },
  67: { label: 'Heavy freezing rain', shortLabel: 'Frz. Rain', icon: 'freezing-rain', isPrecipitation: true, isSevere: true },
  71: { label: 'Slight snow fall', shortLabel: 'Light Snow', icon: 'snow', isPrecipitation: true, isSevere: false },
  73: { label: 'Moderate snow fall', shortLabel: 'Snow', icon: 'snow', isPrecipitation: true, isSevere: false },
  75: { label: 'Heavy snow fall', shortLabel: 'Heavy Snow', icon: 'snow', isPrecipitation: true, isSevere: true },
  77: { label: 'Snow grains', shortLabel: 'Snow Grains', icon: 'snow', isPrecipitation: true, isSevere: false },
  80: { label: 'Slight rain showers', shortLabel: 'Showers', icon: 'rain', isPrecipitation: true, isSevere: false },
  81: { label: 'Moderate rain showers', shortLabel: 'Rain Showers', icon: 'rain', isPrecipitation: true, isSevere: false },
  82: { label: 'Violent rain showers', shortLabel: 'Heavy Showers', icon: 'rain', isPrecipitation: true, isSevere: true },
  85: { label: 'Slight snow showers', shortLabel: 'Snow Showers', icon: 'snow', isPrecipitation: true, isSevere: false },
  86: { label: 'Heavy snow showers', shortLabel: 'Heavy Snow', icon: 'snow', isPrecipitation: true, isSevere: true },
  95: { label: 'Thunderstorm', shortLabel: 'Storm', icon: 'thunderstorm', isPrecipitation: true, isSevere: true },
  96: { label: 'Thunderstorm with slight hail', shortLabel: 'Storm & Hail', icon: 'thunderstorm', isPrecipitation: true, isSevere: true },
  99: { label: 'Thunderstorm with heavy hail', shortLabel: 'Severe Storm', icon: 'thunderstorm', isPrecipitation: true, isSevere: true },
};

export function getWmoCondition(code: number): WmoConditionInfo {
  return (
    WMO_MAP[code] ?? {
      label: 'Variable conditions',
      shortLabel: 'Variable',
      icon: 'cloudy',
      isPrecipitation: false,
      isSevere: false,
    }
  );
}

export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'fahrenheit') {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function formatTemperature(celsius: number, unit: TemperatureUnit, decimals = 0): string {
  const val = convertTemperature(celsius, unit);
  const symbol = unit === 'fahrenheit' ? '°F' : '°C';
  return `${val.toFixed(decimals)}${symbol}`;
}

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string {
  if (unit === 'fahrenheit') {
    const mph = kmh * 0.621371;
    return `${Math.round(mph)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

export function getCompassDirection(degrees: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 45) % 8;
  return directions[idx];
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}°${latDir}, ${Math.abs(lon).toFixed(2)}°${lonDir}`;
}

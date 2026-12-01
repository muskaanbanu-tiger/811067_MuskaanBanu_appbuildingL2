import type {
  DailyForecastItem,
  GeocodingLocation,
  WeatherIntelligenceData,
} from '../types/weather';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export class CityNotFoundError extends Error {
  constructor(cityQuery: string) {
    super(`City not found for "${cityQuery}". Check the spelling or try a major city.`);
    this.name = 'CityNotFoundError';
  }
}

interface RawGeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
    timezone?: string;
  }>;
}

interface RawForecastResponse {
  timezone: string;
  timezone_abbreviation: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    surface_pressure: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    apparent_temperature_max: number[];
    precipitation_sum: number[];
    precipitation_probability_max: number[];
    wind_speed_10m_max: number[];
    uv_index_max: number[];
  };
}

function formatDailyLabels(isoDate: string, index: number): { dayName: string; shortDate: string } {
  const [year, month, day] = isoDate.split('-').map(Number);
  const utcDate = new Date(Date.UTC(year, (month || 1) - 1, day || 1));
  const dayName =
    index === 0
      ? 'Today'
      : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(utcDate);
  const shortDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(utcDate);

  return { dayName, shortDate };
}

export async function geocodeCity(
  cityName: string,
  signal?: AbortSignal
): Promise<GeocodingLocation> {
  const trimmed = cityName.trim();
  if (!trimmed || trimmed.length < 2) {
    throw new CityNotFoundError(trimmed || 'empty query');
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: '5',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Geocoding service unavailable (HTTP ${response.status}).`);
  }

  const data: RawGeocodingResponse = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new CityNotFoundError(trimmed);
  }

  const top = data.results[0];
  return {
    id: top.id,
    name: top.name,
    latitude: top.latitude,
    longitude: top.longitude,
    country: top.country ?? 'Unknown',
    country_code: top.country_code,
    admin1: top.admin1,
    timezone: top.timezone,
  };
}

export async function fetchForecastForLocation(
  location: GeocodingLocation,
  signal?: AbortSignal
): Promise<WeatherIntelligenceData> {
  const params = new URLSearchParams({
    latitude: location.latitude.toString(),
    longitude: location.longitude.toString(),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'surface_pressure',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!response.ok) {
    throw new Error(`Forecast service unavailable (HTTP ${response.status}).`);
  }

  const raw: RawForecastResponse = await response.json();

  const daily: DailyForecastItem[] = raw.daily.time.map((dateStr, idx) => {
    const { dayName, shortDate } = formatDailyLabels(dateStr, idx);
    return {
      date: dateStr,
      dayName,
      shortDate,
      weatherCode: raw.daily.weather_code[idx] ?? 0,
      tempMax: raw.daily.temperature_2m_max[idx] ?? 0,
      tempMin: raw.daily.temperature_2m_min[idx] ?? 0,
      apparentTempMax: raw.daily.apparent_temperature_max[idx] ?? raw.daily.temperature_2m_max[idx] ?? 0,
      precipitationSum: raw.daily.precipitation_sum[idx] ?? 0,
      precipitationProbabilityMax: raw.daily.precipitation_probability_max[idx] ?? 0,
      windSpeedMax: raw.daily.wind_speed_10m_max[idx] ?? 0,
      uvIndexMax: raw.daily.uv_index_max[idx] ?? 0,
    };
  });

  return {
    location,
    timezone: raw.timezone,
    timezoneAbbreviation: raw.timezone_abbreviation,
    fetchedAt: raw.current.time,
    current: {
      time: raw.current.time,
      temperature: raw.current.temperature_2m,
      apparentTemperature: raw.current.apparent_temperature,
      humidity: raw.current.relative_humidity_2m,
      precipitation: raw.current.precipitation,
      weatherCode: raw.current.weather_code,
      windSpeed: raw.current.wind_speed_10m,
      windDirection: raw.current.wind_direction_10m,
      surfacePressure: raw.current.surface_pressure,
      isDay: raw.current.is_day === 1,
    },
    daily,
  };
}

export async function fetchWeatherByCity(
  cityName: string,
  signal?: AbortSignal
): Promise<WeatherIntelligenceData> {
  const location = await geocodeCity(cityName, signal);
  return fetchForecastForLocation(location, signal);
}

export type TemperatureUnit = 'celsius' | 'fahrenheit';

export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  windDirection: number;
  surfacePressure: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  date: string;
  dayName: string;
  shortDate: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  apparentTempMax: number;
  precipitationSum: number;
  precipitationProbabilityMax: number;
  windSpeedMax: number;
  uvIndexMax: number;
}

export interface WeatherIntelligenceData {
  location: GeocodingLocation;
  timezone: string;
  timezoneAbbreviation: string;
  fetchedAt: string;
  current: CurrentWeather;
  daily: DailyForecastItem[];
}

export type RecommendationCategory = 'umbrella' | 'hydration' | 'outdoor';
export type RecommendationSeverity = 'high' | 'moderate' | 'low';

export interface PlanningRecommendation {
  id: RecommendationCategory;
  categoryLabel: string;
  statusLabel: string;
  severity: RecommendationSeverity;
  headline: string;
  rationale: string;
  metricSummary: string;
}

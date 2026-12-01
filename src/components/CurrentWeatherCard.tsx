import { Droplets, Gauge, Thermometer, Wind } from 'lucide-react';
import type { TemperatureUnit, WeatherIntelligenceData } from '../types/weather';
import {
  formatCoordinates,
  formatTemperature,
  formatWindSpeed,
  getCompassDirection,
  getWmoCondition,
} from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  data: WeatherIntelligenceData;
  unit: TemperatureUnit;
}

function formatLocalObservationTime(isoDateTime: string, tzAbbr: string): string {
  const parts = isoDateTime.split('T');
  const timePart = parts[1] ?? '';
  return `${timePart} ${tzAbbr}`.trim();
}

export function CurrentWeatherCard({ data, unit }: CurrentWeatherCardProps) {
  const { location, current, daily, timezone, timezoneAbbreviation } = data;
  const condition = getWmoCondition(current.weatherCode);
  const today = daily[0];
  const windDir = getCompassDirection(current.windDirection);

  const locationContext = [location.admin1, location.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section
      id="current-weather"
      aria-label="Current weather conditions"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between h-full"
    >
      <div>
        {/* Location header & unboxed meteorological metadata */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              {location.name}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{locationContext}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatCoordinates(location.latitude, location.longitude)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatLocalObservationTime(current.time, timezoneAbbreviation)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{timezone}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <WeatherIcon
              weatherCode={current.weatherCode}
              isDay={current.isDay}
              className="w-9 h-9"
            />
            <div className="text-right">
              <div className="text-sm font-semibold text-slate-900">
                {condition.label}
              </div>
              <div className="text-xs text-slate-500">
                {current.isDay ? 'Daytime observation' : 'Nighttime observation'}
              </div>
            </div>
          </div>
        </div>

        {/* Dominant focal temperature readout */}
        <div className="mt-7 flex flex-wrap items-end justify-between gap-6">
          <div className="flex items-baseline gap-3">
            <span className="text-5xl sm:text-6xl font-mono font-semibold tracking-tight text-slate-900 tabular-nums">
              {formatTemperature(current.temperature, unit)}
            </span>
            {today && (
              <div className="flex items-center gap-2 text-sm font-mono tabular-nums text-slate-500">
                <span>H {formatTemperature(today.tempMax, unit)}</span>
                <span aria-hidden="true">/</span>
                <span>L {formatTemperature(today.tempMin, unit)}</span>
              </div>
            )}
          </div>

          {today && (
            <div className="text-xs sm:text-sm text-slate-600 font-mono tabular-nums">
              Today rain prob: <span className="font-semibold text-slate-900">{today.precipitationProbabilityMax}%</span>
              <span className="mx-2 text-slate-300" aria-hidden="true">|</span>
              UV peak: <span className="font-semibold text-slate-900">{today.uvIndexMax.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>

      {/* 4-column hairline telemetry strip */}
      <div className="mt-8 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-5">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Thermometer className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Feels Like</span>
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-slate-900 tabular-nums">
            {formatTemperature(current.apparentTemperature, unit)}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Droplets className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Humidity</span>
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-slate-900 tabular-nums">
            {current.humidity}%
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Wind className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Wind</span>
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-slate-900 tabular-nums">
            {formatWindSpeed(current.windSpeed, unit)}{' '}
            <span className="text-xs font-medium text-slate-500">{windDir}</span>
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Gauge className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Pressure</span>
          </div>
          <div className="mt-1.5 text-xl font-mono font-semibold text-slate-900 tabular-nums">
            {Math.round(current.surfacePressure)}{' '}
            <span className="text-xs font-medium text-slate-500">hPa</span>
          </div>
        </div>
      </div>
    </section>
  );
}

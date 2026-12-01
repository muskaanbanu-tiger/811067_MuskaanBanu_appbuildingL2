import { Droplets, SunMedium, Thermometer, Wind } from 'lucide-react';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import {
  formatTemperature,
  formatWindSpeed,
  getWmoCondition,
} from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';

interface SevenDayForecastProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function SevenDayForecast({
  daily,
  unit,
  selectedDate,
  onSelectDate,
}: SevenDayForecastProps) {
  const selectedDay =
    daily.find((day) => day.date === selectedDate) ?? daily[0];

  return (
    <section
      id="seven-day-forecast"
      aria-label="7-Day Forecast"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            7-Day Forecast
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Daily outlook with precipitation risk and thermal range
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-slate-500">
          {daily[0]?.shortDate} – {daily[daily.length - 1]?.shortDate}
        </span>
      </div>

      {/* 7 Daily Cards Grid */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {daily.map((day) => {
          const condition = getWmoCondition(day.weatherCode);
          const isSelected = day.date === selectedDay?.date;

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDate(day.date)}
              aria-pressed={isSelected}
              className={`text-left rounded-lg p-3.5 border transition-colors flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                isSelected
                  ? 'border-sky-600 bg-sky-50/40'
                  : 'border-slate-200 bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {day.dayName}
                  </div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    {day.shortDate}
                  </div>
                </div>
                <WeatherIcon weatherCode={day.weatherCode} className="w-7 h-7 shrink-0" />
              </div>

              <div className="mt-3 text-xs text-slate-600 truncate" title={condition.label}>
                {condition.shortLabel}
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-200/80 flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-sm font-semibold text-slate-900">
                  {formatTemperature(day.tempMax, unit)}
                </span>
                <span className="text-xs text-slate-500">
                  {formatTemperature(day.tempMin, unit)}
                </span>
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-sky-700">
                <span>Rain {day.precipitationProbabilityMax}%</span>
                <span className="text-slate-500">{day.precipitationSum.toFixed(1)}mm</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Inspection Strip (no nested card) */}
      {selectedDay && (
        <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">
              Selected Day Breakdown
            </div>
            <div className="mt-0.5 text-base font-semibold text-slate-900">
              {selectedDay.dayName}, {selectedDay.shortDate} ·{' '}
              {getWmoCondition(selectedDay.weatherCode).label}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 text-xs">
            <div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <Thermometer className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Feels-Like Peak</span>
              </div>
              <div className="mt-1 text-sm font-mono font-semibold text-slate-900 tabular-nums">
                {formatTemperature(selectedDay.apparentTempMax, unit)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <Droplets className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Rain Volume</span>
              </div>
              <div className="mt-1 text-sm font-mono font-semibold text-slate-900 tabular-nums">
                {selectedDay.precipitationSum.toFixed(1)} mm ({selectedDay.precipitationProbabilityMax}%)
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <Wind className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Max Wind</span>
              </div>
              <div className="mt-1 text-sm font-mono font-semibold text-slate-900 tabular-nums">
                {formatWindSpeed(selectedDay.windSpeedMax, unit)}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-slate-500">
                <SunMedium className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>UV Index Max</span>
              </div>
              <div className="mt-1 text-sm font-mono font-semibold text-slate-900 tabular-nums">
                {selectedDay.uvIndexMax.toFixed(1)}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

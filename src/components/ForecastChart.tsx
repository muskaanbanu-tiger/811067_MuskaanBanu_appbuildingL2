import { useState } from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemperature, getWmoCondition } from '../utils/wmoCodes';

type PrecipMetricMode = 'probability' | 'volume';

interface ForecastChartProps {
  daily: DailyForecastItem[];
  unit: TemperatureUnit;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

interface ChartDatum {
  date: string;
  label: string;
  shortDate: string;
  conditionLabel: string;
  tempMax: number;
  tempMin: number;
  precipProb: number;
  precipSum: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload?: ChartDatum }>;
  unitSymbol: string;
}

function ChartTooltip({ active, payload, unitSymbol }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0 || !payload[0]?.payload) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 shadow-sm text-xs">
      <div className="font-semibold text-slate-900">
        {point.label} · {point.shortDate}
      </div>
      <div className="text-slate-500 mt-0.5">{point.conditionLabel}</div>

      <div className="mt-2 pt-2 border-t border-slate-100 space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600">High</span>
          <span className="font-semibold text-orange-600">
            {point.tempMax.toFixed(1)}
            {unitSymbol}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600">Low</span>
          <span className="font-semibold text-blue-600">
            {point.tempMin.toFixed(1)}
            {unitSymbol}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600">Rain chance</span>
          <span className="font-semibold text-sky-700">{point.precipProb}%</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-slate-600">Rainfall</span>
          <span className="font-semibold text-slate-900">
            {point.precipSum.toFixed(1)} mm
          </span>
        </div>
      </div>
    </div>
  );
}

export function ForecastChart({
  daily,
  unit,
  selectedDate,
  onSelectDate,
}: ForecastChartProps) {
  const [precipMode, setPrecipMode] = useState<PrecipMetricMode>('probability');
  const unitSymbol = unit === 'fahrenheit' ? '°F' : '°C';

  const chartData: ChartDatum[] = daily.map((day) => ({
    date: day.date,
    label: day.dayName,
    shortDate: day.shortDate,
    conditionLabel: getWmoCondition(day.weatherCode).label,
    tempMax: Number(convertTemperature(day.tempMax, unit).toFixed(1)),
    tempMin: Number(convertTemperature(day.tempMin, unit).toFixed(1)),
    precipProb: day.precipitationProbabilityMax,
    precipSum: Number(day.precipitationSum.toFixed(1)),
  }));

  const maxRainfall = Math.max(...chartData.map((d) => d.precipSum), 5);

  return (
    <section
      id="forecast-chart"
      aria-label="Interactive temperature and precipitation chart"
      className="bg-white border border-slate-200 rounded-xl p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Temperature &amp; Precipitation Trend
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            7-day thermal range ({unitSymbol}) overlaid with{' '}
            {precipMode === 'probability'
              ? 'daily precipitation probability (%)'
              : 'expected rainfall volume (mm)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-4 text-xs text-slate-600 mr-1">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3 h-0.5 bg-orange-600 inline-block" aria-hidden="true" />
              High
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" aria-hidden="true" />
              Low
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-xs bg-sky-200 border border-sky-400 inline-block" aria-hidden="true" />
              {precipMode === 'probability' ? 'Rain %' : 'Rain mm'}
            </span>
          </div>

          <div
            role="group"
            aria-label="Precipitation chart metric"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setPrecipMode('probability')}
              aria-pressed={precipMode === 'probability'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                precipMode === 'probability'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rain Chance (%)
            </button>
            <button
              type="button"
              onClick={() => setPrecipMode('volume')}
              aria-pressed={precipMode === 'volume'}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                precipMode === 'volume'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rainfall (mm)
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 h-72 sm:h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 12, right: 12, left: -12, bottom: 4 }}
            onClick={(state) => {
              const idx = typeof state?.activeTooltipIndex === 'number' ? state.activeTooltipIndex : -1;
              if (idx >= 0 && chartData[idx]) {
                onSelectDate(chartData[idx].date);
              }
            }}
          >
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#475569', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              yAxisId="temp"
              tick={{ fill: '#475569', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${Math.round(v)}°`}
              domain={['auto', 'auto']}
            />
            <YAxis
              yAxisId="precip"
              orientation="right"
              tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={false}
              tickLine={false}
              domain={precipMode === 'probability' ? [0, 100] : [0, Math.ceil(maxRainfall * 1.2)]}
              tickFormatter={(v: number) =>
                precipMode === 'probability' ? `${v}%` : `${v}mm`
              }
            />
            <Tooltip
              content={<ChartTooltip unitSymbol={unitSymbol} />}
              cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
            />
            <Bar
              yAxisId="precip"
              dataKey={precipMode === 'probability' ? 'precipProb' : 'precipSum'}
              fill="#bae6fd"
              stroke="#38bdf8"
              strokeWidth={1}
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
            />
            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="tempMax"
              stroke="#ea580c"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#ea580c', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#ea580c', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="tempMin"
              stroke="#2563eb"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#2563eb', strokeWidth: 0 }}
              activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {selectedDate && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Click any bar or daily card below to inspect a specific day&apos;s metrics.
          </span>
          <span className="font-mono tabular-nums text-slate-700">
            Selected: {daily.find((d) => d.date === selectedDate)?.dayName ?? selectedDate}
          </span>
        </div>
      )}
    </section>
  );
}

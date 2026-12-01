import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastChart } from './components/ForecastChart';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { PlanningPanel } from './components/PlanningPanel';
import { SearchToolbar } from './components/SearchToolbar';
import { SevenDayForecast } from './components/SevenDayForecast';
import { CityNotFoundError, fetchWeatherByCity } from './services/openMeteo';
import type { TemperatureUnit, WeatherIntelligenceData } from './types/weather';
import { generatePlanningRecommendations } from './utils/recommendations';

interface ErrorBannerState {
  title: string;
  message: string;
  isNotFound: boolean;
}

export default function App() {
  const [weatherData, setWeatherData] = useState<WeatherIntelligenceData | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [unit, setUnit] = useState<TemperatureUnit>('celsius');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorBanner, setErrorBanner] = useState<ErrorBannerState | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const activeCityQueryRef = useRef<string>('Chennai');

  const loadCityWeather = useCallback(async (cityQuery: string) => {
    const trimmed = cityQuery.trim();
    if (!trimmed) {
      setErrorBanner({
        title: 'City not found',
        message: 'Please enter a valid city name to look up live weather conditions.',
        isNotFound: true,
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsLoading(true);
    setErrorBanner(null);

    try {
      const result = await fetchWeatherByCity(trimmed, controller.signal);
      activeCityQueryRef.current = result.location.name;
      setWeatherData(result);
      setSelectedDate(result.daily[0]?.date ?? '');
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }

      if (err instanceof CityNotFoundError) {
        setErrorBanner({
          title: 'City not found',
          message: `No matching location found for "${trimmed}". Verify the spelling or select a preset city.`,
          isNotFound: true,
        });
      } else {
        setErrorBanner({
          title: 'Unable to fetch weather data',
          message:
            err instanceof Error
              ? err.message
              : 'Network error while contacting Open-Meteo. Please try again.',
          isNotFound: false,
        });
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadCityWeather('Chennai');
    return () => {
      abortRef.current?.abort();
    };
  }, [loadCityWeather]);

  const handleRefresh = () => {
    const targetCity = weatherData?.location.name ?? activeCityQueryRef.current;
    void loadCityWeather(targetCity);
  };

  const recommendations = weatherData
    ? generatePlanningRecommendations(weatherData.current, weatherData.daily[0], unit)
    : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded"
          >
            Weather Intelligence
          </a>

          <nav
            aria-label="Dashboard sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#current-weather"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Current
            </a>
            <a
              href="#planning-advisories"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Advisories
            </a>
            <a
              href="#forecast-chart"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Trend Chart
            </a>
            <a
              href="#seven-day-forecast"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              7-Day Outlook
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoading}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-60 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </header>

      <main
        id="top"
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6"
      >
        <SearchToolbar
          activeCityName={weatherData?.location.name ?? null}
          isLoading={isLoading}
          unit={unit}
          onSearch={loadCityWeather}
          onUnitChange={setUnit}
        />

        {errorBanner && (
          <div
            role="alert"
            className="bg-rose-50 border border-rose-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h3 className="text-sm font-semibold text-rose-900">
                  {errorBanner.title}
                </h3>
                <p className="mt-0.5 text-sm text-rose-800">
                  {errorBanner.message}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {errorBanner.isNotFound && (
                <>
                  <button
                    type="button"
                    onClick={() => void loadCityWeather('Chennai')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-900 hover:bg-rose-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try Chennai
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadCityWeather('London')}
                    className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-medium text-rose-900 hover:bg-rose-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Try London
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                aria-label="Dismiss error banner"
                className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {isLoading && !weatherData ? (
          <LoadingSkeleton />
        ) : weatherData ? (
          <div
            className={`space-y-6 transition-opacity duration-200 ${
              isLoading ? 'opacity-60 pointer-events-none' : 'opacity-100'
            }`}
          >
            {/* Primary Above-the-Fold Split: Current Weather + Rule-Based Planning */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7">
                <CurrentWeatherCard data={weatherData} unit={unit} />
              </div>
              <div className="lg:col-span-5">
                <PlanningPanel
                  recommendations={recommendations}
                  cityName={weatherData.location.name}
                />
              </div>
            </div>

            {/* Interactive Temperature & Precipitation Chart */}
            <ForecastChart
              daily={weatherData.daily}
              unit={unit}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            {/* 7-Day Forecast Daily Cards */}
            <SevenDayForecast
              daily={weatherData.daily}
              unit={unit}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>
        ) : null}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Weather Intelligence · Live meteorological data via Open-Meteo Geocoding &amp; Forecast APIs
          </span>
          <span>No API keys or user tracking required</span>
        </div>
      </footer>
    </div>
  );
}

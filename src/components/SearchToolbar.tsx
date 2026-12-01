import { useState, type FormEvent } from 'react';
import { Loader2, Search, X } from 'lucide-react';
import type { TemperatureUnit } from '../types/weather';

const QUICK_CITIES = ['Chennai', 'London'] as const;

interface SearchToolbarProps {
  activeCityName: string | null;
  isLoading: boolean;
  unit: TemperatureUnit;
  onSearch: (city: string) => void;
  onUnitChange: (unit: TemperatureUnit) => void;
}

export function SearchToolbar({
  activeCityName,
  isLoading,
  unit,
  onSearch,
  onUnitChange,
}: SearchToolbarProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleQuickSelect = (city: string) => {
    setQuery(city);
    onSearch(city);
  };

  return (
    <section
      aria-label="City search and display controls"
      className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <label htmlFor="city-search-input" className="sr-only">
              Search city name
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="city-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any city (e.g., Chennai, London, Tokyo, Berlin)..."
              autoComplete="off"
              className="w-full h-11 pl-10 pr-9 rounded-lg border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 transition-colors"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search input"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-11 px-5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 active:bg-slate-950 disabled:opacity-60 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Loading</span>
              </>
            ) : (
              <span>Search</span>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0">
              Quick select:
            </span>
            <div className="flex items-center gap-1.5">
              {QUICK_CITIES.map((city) => {
                const isActive =
                  activeCityName?.toLowerCase() === city.toLowerCase();
                return (
                  <button
                    key={city}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleQuickSelect(city)}
                    className={`h-10 px-3.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                      isActive
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
                    }`}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="group"
            aria-label="Temperature unit"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => onUnitChange('celsius')}
              aria-pressed={unit === 'celsius'}
              className={`h-8 px-3 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                unit === 'celsius'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              °C
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('fahrenheit')}
              aria-pressed={unit === 'fahrenheit'}
              className={`h-8 px-3 rounded-md text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                unit === 'fahrenheit'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              °F
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

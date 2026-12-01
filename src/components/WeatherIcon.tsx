import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWmoCondition } from '../utils/wmoCodes';

interface WeatherIconProps {
  weatherCode: number;
  isDay?: boolean;
  className?: string;
}

export function WeatherIcon({
  weatherCode,
  isDay = true,
  className = 'w-6 h-6',
}: WeatherIconProps) {
  const { icon } = getWmoCondition(weatherCode);

  switch (icon) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-500`} aria-hidden="true" />
      ) : (
        <Moon className={`${className} text-slate-600`} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun className={`${className} text-amber-500`} aria-hidden="true" />
      ) : (
        <CloudMoon className={`${className} text-slate-600`} aria-hidden="true" />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-500`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-600`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-600`} aria-hidden="true" />;
    case 'freezing-rain':
      return <CloudRainWind className={`${className} text-indigo-600`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`${className} text-cyan-600`} aria-hidden="true" />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-rose-600`} aria-hidden="true" />;
    default:
      return <Cloud className={`${className} text-slate-500`} aria-hidden="true" />;
  }
}

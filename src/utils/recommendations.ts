import type {
  CurrentWeather,
  DailyForecastItem,
  PlanningRecommendation,
  TemperatureUnit,
} from '../types/weather';
import { formatTemperature, formatWindSpeed, getWmoCondition } from './wmoCodes';

export function generatePlanningRecommendations(
  current: CurrentWeather,
  today: DailyForecastItem | undefined,
  unit: TemperatureUnit
): PlanningRecommendation[] {
  const condition = getWmoCondition(current.weatherCode);
  const precipProb = today?.precipitationProbabilityMax ?? 0;
  const precipSum = today?.precipitationSum ?? current.precipitation;
  const maxTemp = today?.tempMax ?? current.temperature;
  const feelsLike = current.apparentTemperature;
  const peakFeelsLike = today?.apparentTempMax ?? feelsLike;
  const windMax = Math.max(current.windSpeed, today?.windSpeedMax ?? 0);
  const uvMax = today?.uvIndexMax ?? 0;

  // 1. Umbrella & Rain Gear Rule Engine
  let umbrella: PlanningRecommendation;
  if (condition.isPrecipitation || precipProb >= 60 || precipSum >= 3) {
    umbrella = {
      id: 'umbrella',
      categoryLabel: 'Umbrella & Rain',
      statusLabel: 'Carry Umbrella',
      severity: 'high',
      headline: 'Pack a sturdy umbrella or waterproof shell',
      rationale: `${precipProb}% peak rain probability with ${precipSum.toFixed(1)} mm expected accumulation (${condition.label.toLowerCase()}).`,
      metricSummary: `${precipProb}% chance · ${precipSum.toFixed(1)} mm`,
    };
  } else if (precipProb >= 30 || precipSum >= 0.5) {
    umbrella = {
      id: 'umbrella',
      categoryLabel: 'Umbrella & Rain',
      statusLabel: 'Compact Umbrella',
      severity: 'moderate',
      headline: 'Keep a compact umbrella handy for passing showers',
      rationale: `Moderate ${precipProb}% precipitation probability today (${precipSum.toFixed(1)} mm projected).`,
      metricSummary: `${precipProb}% chance · ${precipSum.toFixed(1)} mm`,
    };
  } else {
    umbrella = {
      id: 'umbrella',
      categoryLabel: 'Umbrella & Rain',
      statusLabel: 'Not Needed',
      severity: 'low',
      headline: 'No umbrella required for today',
      rationale: `Low ${precipProb}% rain chance with dry skies (${condition.label.toLowerCase()}) and ${precipSum.toFixed(1)} mm expected.`,
      metricSummary: `${precipProb}% chance · ${precipSum.toFixed(1)} mm`,
    };
  }

  // 2. Hydration & Thermal Comfort Rule Engine
  let hydration: PlanningRecommendation;
  const effectiveHeat = Math.max(feelsLike, peakFeelsLike);
  if (effectiveHeat >= 33 || (maxTemp >= 30 && current.humidity >= 65)) {
    hydration = {
      id: 'hydration',
      categoryLabel: 'Hydration Advisory',
      statusLabel: 'High Hydration',
      severity: 'high',
      headline: 'Increase fluid intake and schedule shade breaks',
      rationale: `Feels like ${formatTemperature(feelsLike, unit)} with ${current.humidity}% humidity and a ${formatTemperature(maxTemp, unit)} high accelerates fluid loss.`,
      metricSummary: `Feels ${formatTemperature(feelsLike, unit)} · ${current.humidity}% RH`,
    };
  } else if (effectiveHeat >= 26 || current.humidity >= 75) {
    hydration = {
      id: 'hydration',
      categoryLabel: 'Hydration Advisory',
      statusLabel: 'Stay Hydrated',
      severity: 'moderate',
      headline: 'Carry a water bottle during extended outdoor transit',
      rationale: `Warm ${formatTemperature(effectiveHeat, unit)} peak heat index and ${current.humidity}% relative humidity warrant regular water intake.`,
      metricSummary: `Feels ${formatTemperature(feelsLike, unit)} · ${current.humidity}% RH`,
    };
  } else if (feelsLike <= 8) {
    hydration = {
      id: 'hydration',
      categoryLabel: 'Hydration Advisory',
      statusLabel: 'Cool & Layered',
      severity: 'moderate',
      headline: 'Layer insulation and maintain steady hydration',
      rationale: `Cool ${formatTemperature(feelsLike, unit)} apparent temperature masks thirst cues—keep warm fluids nearby.`,
      metricSummary: `Feels ${formatTemperature(feelsLike, unit)} · ${current.humidity}% RH`,
    };
  } else {
    hydration = {
      id: 'hydration',
      categoryLabel: 'Hydration Advisory',
      statusLabel: 'Routine Intake',
      severity: 'low',
      headline: 'Normal hydration cadence is sufficient',
      rationale: `Comfortable thermal balance at ${formatTemperature(feelsLike, unit)} feels-like and ${current.humidity}% relative humidity.`,
      metricSummary: `Feels ${formatTemperature(feelsLike, unit)} · ${current.humidity}% RH`,
    };
  }

  // 3. Outdoor Activity, Wind & UV Rule Engine
  let outdoor: PlanningRecommendation;
  if (condition.isSevere || windMax >= 45) {
    outdoor = {
      id: 'outdoor',
      categoryLabel: 'Outdoor Alert',
      statusLabel: 'Weather Alert',
      severity: 'high',
      headline: 'Limit exposed outdoor plans and monitor conditions',
      rationale: `${condition.label} with peak winds up to ${formatWindSpeed(windMax, unit)} creates hazardous outdoor conditions.`,
      metricSummary: `Wind ${formatWindSpeed(windMax, unit)} · UV ${uvMax.toFixed(1)}`,
    };
  } else if (uvMax >= 7 || windMax >= 28 || condition.icon === 'fog') {
    const driver =
      uvMax >= 7
        ? `High UV index (${uvMax.toFixed(1)})—apply SPF 30+ and wear sunglasses between 11:00 and 15:00`
        : windMax >= 28
          ? `Breezy gusts near ${formatWindSpeed(windMax, unit)} may affect cycling or open-air events`
          : `Reduced visibility from ${condition.label.toLowerCase()} requires travel caution`;

    outdoor = {
      id: 'outdoor',
      categoryLabel: 'Outdoor Alert',
      statusLabel: 'Plan with Care',
      severity: 'moderate',
      headline: uvMax >= 7 ? 'UV protection advised for midday outdoors' : 'Account for wind or visibility outdoors',
      rationale: `${driver}.`,
      metricSummary: `Wind ${formatWindSpeed(windMax, unit)} · UV ${uvMax.toFixed(1)}`,
    };
  } else {
    outdoor = {
      id: 'outdoor',
      categoryLabel: 'Outdoor Alert',
      statusLabel: 'Favorable',
      severity: 'low',
      headline: 'Favorable conditions for outdoor commuting and exercise',
      rationale: `Manageable ${formatWindSpeed(windMax, unit)} winds, moderate UV (${uvMax.toFixed(1)}), and stable ${condition.label.toLowerCase()} skies.`,
      metricSummary: `Wind ${formatWindSpeed(windMax, unit)} · UV ${uvMax.toFixed(1)}`,
    };
  }

  return [umbrella, hydration, outdoor];
}

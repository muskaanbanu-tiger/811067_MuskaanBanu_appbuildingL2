import {
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Info,
  SunMedium,
  Umbrella,
} from 'lucide-react';
import type {
  PlanningRecommendation,
  RecommendationCategory,
  RecommendationSeverity,
} from '../types/weather';

interface PlanningPanelProps {
  recommendations: PlanningRecommendation[];
  cityName: string;
}

function getCategoryIcon(id: RecommendationCategory) {
  switch (id) {
    case 'umbrella':
      return Umbrella;
    case 'hydration':
      return Droplets;
    case 'outdoor':
      return SunMedium;
  }
}

function getSeverityVisual(severity: RecommendationSeverity) {
  switch (severity) {
    case 'high':
      return {
        textClass: 'text-rose-700',
        icon: AlertTriangle,
      };
    case 'moderate':
      return {
        textClass: 'text-amber-700',
        icon: Info,
      };
    case 'low':
      return {
        textClass: 'text-emerald-700',
        icon: CheckCircle2,
      };
  }
}

export function PlanningPanel({ recommendations, cityName }: PlanningPanelProps) {
  return (
    <section
      id="planning-advisories"
      aria-label="Rule-based planning recommendations"
      className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col h-full"
    >
      <div className="pb-4 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900">
          Planning Recommendations
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Live rule-based advisories for {cityName} today
        </p>
      </div>

      <div className="divide-y divide-slate-200 flex-1 flex flex-col justify-between">
        {recommendations.map((rec) => {
          const CategoryIcon = getCategoryIcon(rec.id);
          const severity = getSeverityVisual(rec.severity);
          const StatusIcon = severity.icon;

          return (
            <div key={rec.id} className="py-4 first:pt-4 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <CategoryIcon className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                  <span>{rec.categoryLabel}</span>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${severity.textClass}`}
                >
                  <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{rec.statusLabel}</span>
                </div>
              </div>

              <h3 className="mt-1.5 text-sm font-semibold text-slate-900">
                {rec.headline}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {rec.rationale}
              </p>

              <div className="mt-2 text-[11px] font-mono tabular-nums text-slate-400">
                Basis: {rec.metricSummary}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

import React from 'react';
import {
  Sparkles,
  Umbrella,
  Shirt,
  Sun,
  Wind,
  Activity,
  Home,
  AlertTriangle,
  CheckCircle2,
  Info,
  Flame,
} from 'lucide-react';
import { ForecastData, UnitSystem } from '../types/weather';
import { generatePlanningInsights } from '../utils/planningInsights';

interface WeatherIntelligenceCardProps {
  data: ForecastData;
  unitSystem: UnitSystem;
}

export const WeatherIntelligenceCard: React.FC<WeatherIntelligenceCardProps> = ({
  data,
  unitSystem,
}) => {
  const insights = generatePlanningInsights(data, unitSystem);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Umbrella':
        return <Umbrella className="w-5 h-5" />;
      case 'Shirt':
        return <Shirt className="w-5 h-5" />;
      case 'Sun':
        return <Sun className="w-5 h-5" />;
      case 'Wind':
        return <Wind className="w-5 h-5" />;
      case 'Activity':
        return <Activity className="w-5 h-5" />;
      case 'Home':
        return <Home className="w-5 h-5" />;
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'alert':
        return {
          cardBg: 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/60',
          iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-300',
          titleColor: 'text-rose-950 dark:text-rose-100',
          bodyColor: 'text-rose-800 dark:text-rose-200/90',
          badgeBg: 'bg-rose-200/60 text-rose-900 dark:bg-rose-900 dark:text-rose-200',
          BadgeIcon: AlertTriangle,
        };
      case 'warning':
        return {
          cardBg: 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60',
          iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-900/60 dark:text-amber-300',
          titleColor: 'text-amber-950 dark:text-amber-100',
          bodyColor: 'text-amber-800 dark:text-amber-200/90',
          badgeBg: 'bg-amber-200/60 text-amber-900 dark:bg-amber-900 dark:text-amber-200',
          BadgeIcon: Info,
        };
      case 'success':
        return {
          cardBg: 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60',
          iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/60 dark:text-emerald-300',
          titleColor: 'text-emerald-950 dark:text-emerald-100',
          bodyColor: 'text-emerald-800 dark:text-emerald-200/90',
          badgeBg: 'bg-emerald-200/60 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-200',
          BadgeIcon: CheckCircle2,
        };
      default:
        return {
          cardBg: 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900/60',
          iconBg: 'bg-sky-100 text-sky-600 dark:bg-sky-900/60 dark:text-sky-300',
          titleColor: 'text-sky-950 dark:text-sky-100',
          bodyColor: 'text-sky-800 dark:text-sky-200/90',
          badgeBg: 'bg-sky-200/60 text-sky-900 dark:bg-sky-900 dark:text-sky-200',
          BadgeIcon: Info,
        };
    }
  };

  return (
    <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 transition-all space-y-4">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Smart Planning Insights
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automated weather recommendations for your day
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 rounded-full border border-sky-200 dark:border-sky-800">
          Live Intelligence
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((item, idx) => {
          const style = getSeverityStyle(item.severity);
          const BadgeIcon = style.BadgeIcon;

          return (
            <div
              key={idx}
              className={`p-4 rounded-2xl border transition-all ${style.cardBg} flex flex-col justify-between`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2.5 rounded-xl shrink-0 ${style.iconBg}`}>
                  {getIcon(item.iconName)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-sm font-bold ${style.titleColor}`}>
                      {item.title}
                    </h4>
                  </div>
                  <p className={`text-xs leading-relaxed ${style.bodyColor}`}>
                    {item.message}
                  </p>
                </div>
              </div>

              {item.actionableText && (
                <div className="mt-3 pt-2.5 border-t border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between text-[11px] font-medium">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${style.badgeBg}`}>
                    <BadgeIcon className="w-3 h-3" />
                    {item.actionableText}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

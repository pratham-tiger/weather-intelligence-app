import React from 'react';
import { AlertCircle, RefreshCw, Search, MapPin } from 'lucide-react';
import { LocationResult } from '../types/weather';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
  onSelectPopular?: (loc: LocationResult) => void;
}

const DEFAULT_POPULAR: LocationResult[] = [
  { id: 5128581, name: 'New York', latitude: 40.71427, longitude: -74.00597, country: 'United States' },
  { id: 2643743, name: 'London', latitude: 51.50853, longitude: -0.12574, country: 'United Kingdom' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.69171, country: 'Japan' },
  { id: 2988507, name: 'Paris', latitude: 48.85341, longitude: 2.3488, country: 'France' },
];

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  onRetry,
  onSelectPopular,
}) => {
  return (
    <div className="w-full max-w-2xl mx-auto rounded-3xl bg-amber-50/90 dark:bg-slate-900/90 backdrop-blur-xl border border-amber-200/80 dark:border-amber-900/50 p-6 md:p-8 shadow-xl text-center space-y-4 my-6">
      <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-inner">
        <AlertCircle className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          City Not Found
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          {message}
        </p>
      </div>

      <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-2 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        )}
      </div>

      {onSelectPopular && (
        <div className="pt-4 border-t border-amber-200/60 dark:border-amber-900/40">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            Or select a popular destination:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {DEFAULT_POPULAR.map((loc) => (
              <button
                key={loc.id}
                onClick={() => onSelectPopular(loc)}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1.5 shadow-xs"
              >
                <MapPin className="w-3 h-3 text-sky-500" />
                {loc.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

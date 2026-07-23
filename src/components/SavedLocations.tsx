import React from 'react';
import { Star, MapPin, Trash2 } from 'lucide-react';
import { LocationResult } from '../types/weather';

interface SavedLocationsProps {
  savedLocations: LocationResult[];
  activeLocationId: number;
  onSelectLocation: (loc: LocationResult) => void;
  onRemoveLocation: (locId: number) => void;
}

export const SavedLocations: React.FC<SavedLocationsProps> = ({
  savedLocations,
  activeLocationId,
  onSelectLocation,
  onRemoveLocation,
}) => {
  if (savedLocations.length === 0) {
    return null;
  }

  return (
    <div className="rounded-3xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
          Saved Favorite Cities
        </div>
        <span className="text-xs text-slate-400 font-medium">
          {savedLocations.length} saved
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {savedLocations.map((loc) => {
          const isActive = loc.id === activeLocationId;
          return (
            <div
              key={loc.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isActive
                  ? 'bg-sky-500 text-white border-sky-500 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/60 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              <button
                onClick={() => onSelectLocation(loc)}
                className="flex items-center gap-1.5 hover:underline focus:outline-none"
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[100px]">{loc.name}</span>
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveLocation(loc.id);
                }}
                className={`p-0.5 rounded hover:bg-slate-200/60 dark:hover:bg-slate-700 text-slate-400 ${
                  isActive ? 'hover:bg-sky-600 text-sky-100' : ''
                }`}
                title="Remove city"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

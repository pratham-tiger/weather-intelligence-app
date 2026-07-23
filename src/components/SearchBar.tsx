import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, X, History, Loader2, Sparkles } from 'lucide-react';
import { LocationResult } from '../types/weather';
import { searchLocation, reverseGeocode } from '../services/weatherApi';

interface SearchBarProps {
  onSelectLocation: (loc: LocationResult) => void;
  isLoading: boolean;
  onError: (msg: string | null) => void;
}

const POPULAR_CITIES: LocationResult[] = [
  { id: 5128581, name: 'New York', latitude: 40.71427, longitude: -74.00597, country: 'United States', admin1: 'New York' },
  { id: 2643743, name: 'London', latitude: 51.50853, longitude: -0.12574, country: 'United Kingdom', admin1: 'England' },
  { id: 1850147, name: 'Tokyo', latitude: 35.6895, longitude: 139.69171, country: 'Japan', admin1: 'Tokyo' },
  { id: 2988507, name: 'Paris', latitude: 48.85341, longitude: 2.3488, country: 'France', admin1: 'Île-de-France' },
  { id: 2147714, name: 'Sydney', latitude: -33.86785, longitude: 151.20732, country: 'Australia', admin1: 'New South Wales' },
  { id: 1275339, name: 'Mumbai', latitude: 19.07283, longitude: 72.88261, country: 'India', admin1: 'Maharashtra' },
];

export const SearchBar: React.FC<SearchBarProps> = ({ onSelectLocation, isLoading, onError }) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [recentSearches, setRecentSearches] = useState<LocationResult[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('weather_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Could not read recent searches:', e);
    }
  }, []);

  const saveRecentSearch = (loc: LocationResult) => {
    try {
      setRecentSearches((prev) => {
        const filtered = prev.filter((item) => item.id !== loc.id && item.name !== loc.name);
        const updated = [loc, ...filtered].slice(0, 5);
        localStorage.setItem('weather_recent_searches', JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.warn('Could not save recent search:', e);
    }
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live search
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      onError(null);
      try {
        const results = await searchLocation(trimmed);
        setSearchResults(results);
        setIsOpen(true);
        if (results.length === 0) {
          onError(`No city found matching "${trimmed}". Please check the spelling.`);
        }
      } catch (err) {
        console.error('Search error:', err);
        onError('Failed to connect to city search service. Please check your network connection.');
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (loc: LocationResult) => {
    setQuery('');
    setIsOpen(false);
    setSearchResults([]);
    onError(null);
    saveRecentSearch(loc);
    onSelectLocation(loc);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setIsSearching(true);
    onError(null);
    try {
      const results = await searchLocation(trimmed);
      if (results && results.length > 0) {
        handleSelect(results[0]);
      } else {
        onError(`City "${trimmed}" not found. Please try another city name.`);
      }
    } catch (err) {
      onError('Unable to search city right now. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      onError('Geolocation is not supported by your browser.');
      return;
    }

    setDetectingLocation(true);
    onError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const locResult = await reverseGeocode(latitude, longitude);
          handleSelect(locResult);
        } catch (err) {
          onError('Failed to detect city from coordinates. Selecting fallback location.');
        } finally {
          setDetectingLocation(false);
        }
      },
      (error) => {
        setDetectingLocation(false);
        if (error.code === error.PERMISSION_DENIED) {
          onError('Location permission denied. Please search for a city manually above.');
        } else {
          onError('Unable to retrieve your current location. Please search for a city name.');
        }
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-3" ref={wrapperRef}>
      <form onSubmit={handleFormSubmit} className="relative flex items-center">
        <div className="relative w-full">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            {isSearching ? (
              <Loader2 className="w-5 h-5 animate-spin text-sky-500" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </div>
          
          <input
            id="city-search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Search city name (e.g., Tokyo, London, San Francisco)..."
            className="w-full pl-12 pr-28 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-slate-950/50 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-base transition-all"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSearchResults([]);
              }}
              className="absolute inset-y-0 right-28 pr-2 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          <button
            type="submit"
            disabled={!query.trim() || isSearching || isLoading}
            className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-medium rounded-xl text-sm transition-colors flex items-center gap-1.5 shadow-sm"
          >
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {/* Dropdown Results */}
      {isOpen && (searchResults.length > 0 || query.length >= 2) && (
        <div className="absolute z-50 w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden mt-1 max-h-80 overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="py-2">
              <div className="px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Matching Cities
              </div>
              {searchResults.map((loc) => (
                <button
                  key={`${loc.id}-${loc.latitude}-${loc.longitude}`}
                  onClick={() => handleSelect(loc)}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 group-hover:bg-sky-500 group-hover:text-white transition-colors">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                        {loc.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                    {loc.latitude > 0 ? `${loc.latitude.toFixed(1)}°N` : `${Math.abs(loc.latitude).toFixed(1)}°S`}
                  </span>
                </button>
              ))}
            </div>
          ) : query.length >= 2 && !isSearching ? (
            <div className="p-6 text-center text-slate-500 dark:text-slate-400">
              <p className="text-sm font-medium">No city found for "{query}"</p>
              <p className="text-xs text-slate-400 mt-1">Please check spelling or try a major city name.</p>
            </div>
          ) : null}
        </div>
      )}

      {/* Quick Action Bar: Current Location + Popular Cities + Recent */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={handleDetectLocation}
          disabled={detectingLocation || isLoading}
          className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800/80 hover:bg-sky-100 dark:hover:bg-sky-900/40 text-slate-700 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-400 rounded-xl text-xs font-medium transition-colors flex items-center gap-1.5 border border-slate-200/80 dark:border-slate-700/60"
        >
          {detectingLocation ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500" />
          ) : (
            <MapPin className="w-3.5 h-3.5 text-sky-500" />
          )}
          <span>{detectingLocation ? 'Locating...' : 'My Location'}</span>
        </button>

        <span className="text-xs text-slate-400 dark:text-slate-600 font-medium px-1">Popular:</span>

        {POPULAR_CITIES.map((city) => (
          <button
            key={city.id}
            onClick={() => handleSelect(city)}
            className="px-2.5 py-1 bg-white/70 dark:bg-slate-800/60 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-600 dark:hover:text-sky-300 rounded-lg text-xs font-medium border border-slate-200/60 dark:border-slate-700/50 transition-colors"
          >
            {city.name}
          </button>
        ))}

        {recentSearches.length > 0 && (
          <div className="flex items-center gap-1.5 ml-auto pl-2 border-l border-slate-200 dark:border-slate-800">
            <History className="w-3.5 h-3.5 text-slate-400" />
            <div className="flex items-center gap-1 overflow-x-auto max-w-[200px] scrollbar-none">
              {recentSearches.map((city) => (
                <button
                  key={`recent-${city.id}`}
                  onClick={() => handleSelect(city)}
                  className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded text-[11px] whitespace-nowrap"
                  title={city.country ? `${city.name}, ${city.country}` : city.name}
                >
                  {city.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

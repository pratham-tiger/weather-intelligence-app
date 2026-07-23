import React, { useState, useEffect } from 'react';
import {
  CloudSun,
  Moon,
  Sun,
  Loader2,
  RefreshCw,
  Sparkles,
  Info,
  Globe,
  Compass,
} from 'lucide-react';
import { LocationResult, ForecastData, UnitSystem } from './types/weather';
import { fetchWeatherForecast } from './services/weatherApi';
import { SearchBar } from './components/SearchBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { WeatherIntelligenceCard } from './components/WeatherIntelligenceCard';
import { HourlyForecast } from './components/HourlyForecast';
import { SevenDayForecast } from './components/SevenDayForecast';
import { WeatherDetailsGrid } from './components/WeatherDetailsGrid';
import { SavedLocations } from './components/SavedLocations';
import { ErrorMessage } from './components/ErrorMessage';

const DEFAULT_CITY: LocationResult = {
  id: 2643743,
  name: 'London',
  latitude: 51.50853,
  longitude: -0.12574,
  country: 'United Kingdom',
  admin1: 'England',
};

export default function App() {
  const [activeLocation, setActiveLocation] = useState<LocationResult>(DEFAULT_CITY);
  const [forecastData, setForecastData] = useState<ForecastData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const [savedLocations, setSavedLocations] = useState<LocationResult[]>([]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Initialize Theme and Saved Locations from localStorage
  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem('weather_favorites');
      if (savedFavs) {
        setSavedLocations(JSON.parse(savedFavs));
      }

      const savedTheme = localStorage.getItem('weather_theme');
      if (savedTheme) {
        setIsDarkMode(savedTheme === 'dark');
      } else {
        // System preference default
        setIsDarkMode(window.matchMedia('(prefers-color-scheme: dark)').matches);
      }
    } catch (e) {
      console.warn('Could not initialize local storage preferences:', e);
    }
  }, []);

  // Sync dark mode class with <html> element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('weather_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Load weather when active location changes
  const loadWeatherData = async (loc: LocationResult) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchWeatherForecast(loc);
      setForecastData(data);
      setActiveLocation(loc);
    } catch (err: any) {
      console.error('Failed to load weather:', err);
      setForecastData(null);
      setErrorMsg(
        err.message ||
          `Unable to retrieve weather forecast for "${loc.name}". Please try another city or check your internet connection.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWeatherData(activeLocation);
  }, []);

  const handleSelectLocation = (loc: LocationResult) => {
    setActiveLocation(loc);
    loadWeatherData(loc);
  };

  const handleToggleFavorite = (loc: LocationResult) => {
    setSavedLocations((prev) => {
      const exists = prev.some((item) => item.id === loc.id || item.name === loc.name);
      let updated: LocationResult[];
      if (exists) {
        updated = prev.filter((item) => item.id !== loc.id && item.name !== loc.name);
      } else {
        updated = [...prev, loc];
      }
      try {
        localStorage.setItem('weather_favorites', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not update saved favorites:', e);
      }
      return updated;
    });
  };

  const isCurrentFavorite = savedLocations.some(
    (item) => item.id === activeLocation.id || item.name === activeLocation.name
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Dynamic Background Atmosphere */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-40 dark:opacity-30">
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-sky-400/30 blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 rounded-full bg-teal-400/20 blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 space-y-8">
        {/* App Navbar Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25">
              <CloudSun className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-sky-900 to-slate-800 dark:from-white dark:via-sky-200 dark:to-slate-300 bg-clip-text text-transparent">
                  Weather Intelligence
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  Live
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Open-Meteo Forecast & Smart Day Planning
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => setIsDarkMode((prev) => !prev)}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-500 transition-colors shadow-sm"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => loadWeatherData(activeLocation)}
              disabled={isLoading}
              className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-sky-500 disabled:opacity-50 transition-colors shadow-sm"
              title="Refresh weather data"
            >
              <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin text-sky-500' : ''}`} />
            </button>
          </div>
        </header>

        {/* Search Bar Section */}
        <section>
          <SearchBar
            onSelectLocation={handleSelectLocation}
            isLoading={isLoading}
            onError={(msg) => setErrorMsg(msg)}
          />
        </section>

        {/* Saved Favorites Bar */}
        {savedLocations.length > 0 && (
          <section>
            <SavedLocations
              savedLocations={savedLocations}
              activeLocationId={activeLocation.id}
              onSelectLocation={handleSelectLocation}
              onRemoveLocation={(id) =>
                setSavedLocations((prev) => {
                  const updated = prev.filter((item) => item.id !== id);
                  localStorage.setItem('weather_favorites', JSON.stringify(updated));
                  return updated;
                })
              }
            />
          </section>
        )}

        {/* Error Notification Banner if city search or fetch failed */}
        {errorMsg && (
          <section>
            <ErrorMessage
              message={errorMsg}
              onRetry={() => loadWeatherData(activeLocation)}
              onSelectPopular={handleSelectLocation}
            />
          </section>
        )}

        {/* Loading Skeleton */}
        {isLoading && !forecastData && (
          <div className="w-full max-w-4xl mx-auto py-16 text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-sky-500 mx-auto" />
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Fetching atmospheric forecast for {activeLocation.name}...
            </p>
          </div>
        )}

        {/* Main Weather Dashboard */}
        {forecastData && (
          <main className="space-y-8 animate-fade-in">
            {/* Top Row: Hero Current Weather Card */}
            <section>
              <CurrentWeatherCard
                data={forecastData}
                unitSystem={unitSystem}
                onToggleUnit={() =>
                  setUnitSystem((prev) => (prev === 'metric' ? 'imperial' : 'metric'))
                }
                isFavorite={isCurrentFavorite}
                onToggleFavorite={handleToggleFavorite}
              />
            </section>

            {/* Smart Planning Recommendations Card */}
            <section>
              <WeatherIntelligenceCard data={forecastData} unitSystem={unitSystem} />
            </section>

            {/* 24-Hour Forecast (Cards & Chart) */}
            <section>
              <HourlyForecast hourly={forecastData.hourly} unitSystem={unitSystem} />
            </section>

            {/* 7-Day Forecast */}
            <section>
              <SevenDayForecast daily={forecastData.daily} unitSystem={unitSystem} />
            </section>

            {/* Atmospheric Conditions Grid */}
            <section>
              <WeatherDetailsGrid data={forecastData} unitSystem={unitSystem} />
            </section>
          </main>
        )}

        {/* Footer */}
        <footer className="pt-8 border-t border-slate-200/80 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Globe className="w-4 h-4 text-sky-500" />
            <span>Powered by Open-Meteo Public Weather & Geocoding API</span>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            No API keys required • Built with React, Vite & Tailwind CSS
          </p>
        </footer>
      </div>
    </div>
  );
}

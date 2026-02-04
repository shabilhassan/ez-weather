"use client";

import { useEffect, useState, useCallback } from "react";
import { getWeatherDescription } from "@/lib/weather-api";
import type { WeatherData } from "@/lib/weather-api";
import type { GeocodingResult } from "@/lib/weather-api";

const STORAGE_KEY = "ez-weather-recent";

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRecent(query: string) {
  if (!query.trim()) return;
  const recent = loadRecent().filter((r) => r.toLowerCase() !== query.toLowerCase());
  recent.unshift(query);
  const trimmed = recent.slice(0, 8);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [locationName, setLocationName] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const fetchWeatherByCoords = useCallback(
    async (lat: number, lon: number, timezone?: string) => {
      setStatus("loading");
      setErrorMsg("");
      try {
        const params = new URLSearchParams({
          lat: String(lat),
          lon: String(lon),
          ...(timezone && { timezone }),
        });
        const res = await fetch(`/api/weather?${params}`);
        if (!res.ok) throw new Error("Failed to fetch weather");
        const data: WeatherData = await res.json();
        setWeather(data);
        setStatus("idle");
      } catch (e) {
        setStatus("error");
        setErrorMsg(e instanceof Error ? e.message : "Something went wrong");
      }
    },
    []
  );

  useEffect(() => {
    setRecentSearches(loadRecent());
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus("error");
      setErrorMsg("Geolocation is not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude);
        setLocationName("Your location");
      },
      () => {
        setStatus("error");
        setErrorMsg("Location access denied. Search for a city instead.");
      }
    );
  }, [fetchWeatherByCoords]);

  const handleSelectLocation = async (loc: GeocodingResult) => {
    setShowSuggestions(false);
    setSearchQuery("");
    setLocationName(`${loc.name}, ${loc.country}`);
    saveRecent(`${loc.name}, ${loc.country}`);
    setRecentSearches(loadRecent());
    await fetchWeatherByCoords(loc.latitude, loc.longitude, loc.timezone);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery)}`);
      const results: GeocodingResult[] = await res.json();
      if (results.length === 0) {
        setStatus("error");
        setErrorMsg("No locations found");
        return;
      }
      const first = results[0];
      handleSelectLocation(first);
    } catch (e) {
      setStatus("error");
      setErrorMsg(e instanceof Error ? e.message : "Search failed");
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/geocode?q=${encodeURIComponent(searchQuery)}`);
        const results: GeocodingResult[] = await res.json();
        setSuggestions(results.slice(0, 5));
      } catch {
        setSuggestions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const formatTime = (iso: string) => {
    try {
      return new Date(iso).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return iso;
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-6">
        <h1 className="text-3xl font-bold text-center text-slate-100 tracking-tight">
          EZ Weather
        </h1>

        <div className="relative">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search city or country..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1 px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
            />
            <button
              onClick={handleSearch}
              className="px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-medium transition-colors"
            >
              Search
            </button>
          </div>
          {showSuggestions && suggestions.length > 0 && (
            <ul className="absolute top-full left-0 right-0 mt-1 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden z-10">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectLocation(s)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-700/80 transition-colors text-slate-200"
                  >
                    {s.name}, {s.country}
                    {s.admin1 && ` · ${s.admin1}`}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-slate-500 text-sm">Recent:</span>
            {recentSearches.map((r) => (
              <button
                key={r}
                type="button"
                onClick={async () => {
                  const res = await fetch(`/api/geocode?q=${encodeURIComponent(r)}`);
                  const results: GeocodingResult[] = await res.json();
                  if (results.length > 0) handleSelectLocation(results[0]);
                }}
                className="text-sm px-3 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {r}
              </button>
            ))}
          </div>
        )}

        {status === "loading" && (
          <div className="rounded-2xl bg-slate-800/60 border border-slate-700 p-12 text-center">
            <div className="inline-block w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
            <p className="mt-4 text-slate-400">Loading weather...</p>
          </div>
        )}

        {status === "error" && (
          <div className="rounded-2xl bg-red-950/40 border border-red-800/60 p-8 text-center">
            <p className="text-red-300 font-medium">Error</p>
            <p className="mt-2 text-slate-400">{errorMsg}</p>
            <button
              onClick={() => {
                setStatus("loading");
                navigator.geolocation?.getCurrentPosition(
                  (pos) =>
                    fetchWeatherByCoords(
                      pos.coords.latitude,
                      pos.coords.longitude
                    ),
                  () => {
                    setStatus("error");
                    setErrorMsg("Location access denied.");
                  }
                );
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm"
            >
              Retry location
            </button>
          </div>
        )}

        {status === "idle" && weather && (
          <div className="rounded-2xl bg-gradient-to-br from-slate-800/90 to-slate-900/90 border border-slate-700/80 shadow-xl overflow-hidden">
            <div className="p-8">
              <h2 className="text-xl font-semibold text-slate-100">
                {locationName || "Current location"}
              </h2>
              <p className="text-slate-500 text-sm mt-1">
                Updated {formatTime(weather.time)}
              </p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-bold text-slate-100">
                  {Math.round(weather.temperature)}°
                </span>
                <span className="text-slate-400">C</span>
              </div>
              <p className="text-slate-300 mt-1">
                {getWeatherDescription(weather.weathercode)}
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-slate-500 text-sm">Humidity</p>
                  <p className="text-lg font-medium text-slate-200">
                    {weather.humidity}%
                  </p>
                </div>
                <div className="rounded-xl bg-slate-800/60 p-4">
                  <p className="text-slate-500 text-sm">Wind</p>
                  <p className="text-lg font-medium text-slate-200">
                    {weather.windspeed} km/h
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code: string;
  admin1?: string;
  timezone: string;
}

export interface WeatherData {
  temperature: number;
  windspeed: number;
  winddirection: number;
  weathercode: number;
  humidity: number;
  is_day: number;
  time: string;
  timezone: string;
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  if (!query.trim()) return [];
  const res = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=10&format=json`
  );
  if (!res.ok) throw new Error("Geocoding failed");
  const data = await res.json();
  return data.results ?? [];
}

export async function fetchWeather(
  lat: number,
  lon: number,
  timezone?: string
): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current_weather: "true",
    hourly: "relativehumidity_2m",
    timezone: timezone ?? "auto",
  });
  const res = await fetch(`${WEATHER_URL}?${params}`);
  if (!res.ok) throw new Error("Weather fetch failed");
  const data = await res.json();
  const current = data.current_weather;
  const hourly = data.hourly;
  const currentTime = current.time;
  const timeIndex = hourly?.time?.indexOf(currentTime) ?? 0;
  const humidity = hourly?.relativehumidity_2m?.[timeIndex] ?? 0;
  return {
    temperature: current.temperature,
    windspeed: current.windspeed,
    winddirection: current.winddirection,
    weathercode: current.weathercode,
    humidity,
    is_day: current.is_day,
    time: current.time,
    timezone: data.timezone ?? "UTC",
  };
}

export function getWeatherDescription(code: number): string {
  const codes: Record<number, string> = {
    0: "Clear",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Dense drizzle",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    71: "Slight snow",
    73: "Moderate snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Thunderstorm with heavy hail",
  };
  return codes[code] ?? "Unknown";
}

const API_CONFIG = {
  geocodingBase: "https://geocoding-api.open-meteo.com/v1/search",
  forecastBase: "https://api.open-meteo.com/v1/forecast",
  lastCityKey: "interncircle_weather_last_city",
};

// Emoji-free WMO weather code mapping
const WEATHER_CODES = {
  0: { label: "Clear", description: "Clear sky" },
  1: { label: "Mostly Clear", description: "Mainly clear" },
  2: { label: "Partly Cloudy", description: "Partly cloudy" },
  3: { label: "Cloudy", description: "Overcast" },
  45: { label: "Fog", description: "Foggy conditions" },
  48: { label: "Fog", description: "Depositing rime fog" },
  51: { label: "Drizzle", description: "Light drizzle" },
  53: { label: "Drizzle", description: "Moderate drizzle" },
  55: { label: "Drizzle", description: "Dense drizzle" },
  56: { label: "Freezing Drizzle", description: "Light freezing drizzle" },
  57: { label: "Freezing Drizzle", description: "Dense freezing drizzle" },
  61: { label: "Rain", description: "Slight rain" },
  63: { label: "Rain", description: "Moderate rain" },
  65: { label: "Rain", description: "Heavy rain" },
  66: { label: "Freezing Rain", description: "Light freezing rain" },
  67: { label: "Freezing Rain", description: "Heavy freezing rain" },
  71: { label: "Snow", description: "Slight snowfall" },
  73: { label: "Snow", description: "Moderate snowfall" },
  75: { label: "Snow", description: "Heavy snowfall" },
  77: { label: "Snow Grains", description: "Snow grains" },
  80: { label: "Showers", description: "Slight rain showers" },
  81: { label: "Showers", description: "Moderate rain showers" },
  82: { label: "Showers", description: "Violent rain showers" },
  85: { label: "Snow Showers", description: "Slight snow showers" },
  86: { label: "Snow Showers", description: "Heavy snow showers" },
  95: { label: "Thunderstorm", description: "Thunderstorm" },
  96: { label: "Thunderstorm", description: "Thunderstorm with slight hail" },
  99: { label: "Thunderstorm", description: "Thunderstorm with heavy hail" },
};

const form = document.getElementById("weather-form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const currentEl = document.getElementById("current-weather");
const forecastHeadingEl = document.getElementById("forecast-heading");
const forecastGridEl = document.getElementById("forecast-grid");

function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { label: "Variable", description: "Conditions vary" };
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("is-error", isError);
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  cityInput.disabled = isLoading;
}

function clearResults() {
  currentEl.hidden = true;
  currentEl.textContent = "";
  forecastHeadingEl.hidden = true;
  forecastGridEl.hidden = true;
  forecastGridEl.textContent = "";
}

function formatDay(isoDateString) {
  const parts = isoDateString.split("-");
  const dateObj =
    parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date(isoDateString);

  return dateObj.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

async function findCity(name) {
  const url = `${API_CONFIG.geocodingBase}?count=1&name=${encodeURIComponent(name)}`;
  let res;

  try {
    res = await fetch(url);
  } catch (err) {
    throw new Error("Network problem: unable to reach the city search service.");
  }

  if (!res.ok) {
    throw new Error("The city search service is not responding right now.");
  }

  const data = await res.json();
  if (!data.results || !data.results.length) {
    throw new Error(`City not found for "${name}". Try another city name.`);
  }

  const match = data.results[0];
  return {
    name: match.name,
    admin1: match.admin1 || "",
    country: match.country || "",
    lat: match.latitude,
    lon: match.longitude,
  };
}

async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,weather_code",
    daily: "temperature_2m_max,temperature_2m_min,weather_code",
    forecast_days: "5",
    timezone: "auto",
  });

  const url = `${API_CONFIG.forecastBase}?${params.toString()}`;
  let res;

  try {
    res = await fetch(url);
  } catch (err) {
    throw new Error("Network problem: unable to load the weather forecast.");
  }

  if (!res.ok) {
    throw new Error("Could not load the forecast right now.");
  }

  return res.json();
}

function renderCurrentWeather(city, currentData) {
  currentEl.textContent = "";

  const infoBox = document.createElement("div");

  const locationTitle = document.createElement("p");
  locationTitle.className = "current-location";
  const locationParts = [city.name, city.admin1, city.country].filter(Boolean);
  locationTitle.textContent = locationParts.join(", ");

  const weatherInfo = getWeatherInfo(currentData.weather_code);
  const conditionText = document.createElement("p");
  conditionText.className = "current-condition";
  conditionText.textContent = weatherInfo.description;

  infoBox.append(locationTitle, conditionText);

  const metricsBox = document.createElement("div");
  metricsBox.className = "current-metrics";

  const tempEl = document.createElement("p");
  tempEl.className = "current-temp";
  tempEl.textContent = `${Math.round(currentData.temperature_2m)}°C`;

  const badgeEl = document.createElement("span");
  badgeEl.className = "weather-badge";
  badgeEl.textContent = weatherInfo.label;

  metricsBox.append(tempEl, badgeEl);
  currentEl.append(infoBox, metricsBox);
  currentEl.hidden = false;
}

function renderForecast(dailyData) {
  forecastGridEl.textContent = "";

  const days = dailyData.time || [];
  const maxTemps = dailyData.temperature_2m_max || [];
  const minTemps = dailyData.temperature_2m_min || [];
  const codes = dailyData.weather_code || [];

  const count = Math.min(5, days.length);

  for (let i = 0; i < count; i += 1) {
    const card = document.createElement("article");
    card.className = "forecast-card";

    const dateEl = document.createElement("p");
    dateEl.className = "forecast-date";
    dateEl.textContent = formatDay(days[i]);

    const info = getWeatherInfo(codes[i]);
    const labelEl = document.createElement("p");
    labelEl.className = "forecast-label";
    labelEl.textContent = info.label;

    const tempsRow = document.createElement("div");
    tempsRow.className = "forecast-temps";

    const maxEl = document.createElement("span");
    maxEl.className = "temp-max";
    maxEl.textContent = `High: ${Math.round(maxTemps[i])}°C`;

    const minEl = document.createElement("span");
    minEl.className = "temp-min";
    minEl.textContent = `Low: ${Math.round(minTemps[i])}°C`;

    tempsRow.append(maxEl, minEl);
    card.append(dateEl, labelEl, tempsRow);
    forecastGridEl.append(card);
  }

  forecastHeadingEl.hidden = count === 0;
  forecastGridEl.hidden = count === 0;
}

function saveLastCity(cityName) {
  try {
    localStorage.setItem(API_CONFIG.lastCityKey, cityName);
  } catch (err) {
    // Ignore storage errors
  }
}

function loadLastCity() {
  try {
    return localStorage.getItem(API_CONFIG.lastCityKey) || "";
  } catch (err) {
    return "";
  }
}

async function searchCityWeather(rawName) {
  const cityName = rawName.trim();
  if (!cityName) {
    clearResults();
    setStatus("Please enter a city name before searching.", true);
    cityInput.focus();
    return;
  }

  setLoading(true);
  setStatus(`Loading weather for "${cityName}"...`, false);

  try {
    const city = await findCity(cityName);
    const weather = await getWeather(city.lat, city.lon);

    if (!weather.current || !weather.daily) {
      throw new Error("Incomplete weather data received from the service.");
    }

    renderCurrentWeather(city, weather.current);
    renderForecast(weather.daily);
    saveLastCity(city.name);
    cityInput.value = city.name;
    setStatus(`Showing live weather and 5-day forecast for ${city.name}.`, false);
  } catch (err) {
    clearResults();
    setStatus(err.message || "Something went wrong while loading weather.", true);
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  searchCityWeather(cityInput.value);
});

const savedCity = loadLastCity();
if (savedCity) {
  cityInput.value = savedCity;
  searchCityWeather(savedCity);
}
'use strict';

// ============================================================================
// Configuration
// ============================================================================
// Replace 'YOUR_API_KEY' with your free OpenWeatherMap API key:
// https://home.openweathermap.org/api_keys
const API_KEY = 'YOUR_API_KEY';
const WEATHER_API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const WEATHER_ICON_BASE_URL = 'https://openweathermap.org/img/wn';

const THEME_CLASSES = [
  'theme-clear',
  'theme-clouds',
  'theme-rain',
  'theme-thunderstorm',
  'theme-snow',
  'theme-mist',
  'theme-night',
];

// ============================================================================
// DOM References
// ============================================================================
const elements = {
  searchForm: document.getElementById('search-form'),
  cityInput: document.getElementById('city-input'),
  searchBtn: document.getElementById('search-btn'),

  errorBanner: document.getElementById('error-banner'),
  errorMessage: document.getElementById('error-message'),
  errorDismissBtn: document.getElementById('error-dismiss-btn'),

  loadingState: document.getElementById('loading-state'),
  loadingMessage: document.getElementById('loading-message'),
  emptyState: document.getElementById('empty-state'),
  weatherDashboard: document.getElementById('weather-dashboard'),

  cityName: document.getElementById('city-name'),
  countryCode: document.getElementById('country-code'),
  localDatetime: document.getElementById('local-datetime'),
  weatherIcon: document.getElementById('weather-icon'),
  mainTemp: document.getElementById('main-temp'),
  mainTempUnit: document.getElementById('main-temp-unit'),
  weatherDescription: document.getElementById('weather-description'),
  feelsLikeTemp: document.getElementById('feels-like-temp'),
  feelsLikeUnit: document.getElementById('feels-like-unit'),

  metricHumidity: document.getElementById('metric-humidity'),
  metricWind: document.getElementById('metric-wind'),
  metricPressure: document.getElementById('metric-pressure'),
  metricVisibility: document.getElementById('metric-visibility'),
  metricSunrise: document.getElementById('metric-sunrise'),
  metricSunset: document.getElementById('metric-sunset'),
};

// ============================================================================
// Application State
// ============================================================================
const state = {
  isLoading: false,
  weatherData: null,
};

// ============================================================================
// API Layer
// ============================================================================

/**
 * Fetches current weather data for a given city name in metric units.
 * @param {string} city
 * @returns {Promise<Object>}
 */
async function fetchWeatherByCity(city) {
  if (!API_KEY || API_KEY === 'YOUR_API_KEY' || API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
    throw new Error(
      'API key is not configured. Please paste your OpenWeatherMap API key into API_KEY in script.js.'
    );
  }

  if (!navigator.onLine) {
    throw new Error('You appear to be offline. Please check your internet connection and try again.');
  }

  const url = `${WEATHER_API_BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${encodeURIComponent(API_KEY)}`;

  let response;
  try {
    response = await fetch(url);
  } catch (networkError) {
    console.error('[Weather App] Network Error:', networkError);
    throw new Error('Network error. Unable to reach the weather service—please check your connection.');
  }

  if (!response.ok) {
    let errorBody = null;
    try {
      const rawText = await response.text();
      try {
        errorBody = JSON.parse(rawText);
      } catch {
        errorBody = rawText;
      }
    } catch {
      errorBody = '(Unable to read error response body)';
    }

    console.error(
      '[Weather App] API Error Response:',
      JSON.stringify(
        {
          status: response.status,
          statusText: response.statusText,
          body: errorBody,
        },
        null,
        2
      )
    );

    if (response.status === 404) {
      throw new Error(`City "${city}" was not found. Please check the spelling and try again.`);
    }
    if (response.status === 401) {
      throw new Error(
        'Invalid or inactive API key. Please verify your OpenWeatherMap API key (new keys can take a few minutes to activate).'
      );
    }
    if (response.status === 429) {
      throw new Error('Too many requests. Please wait a moment and try again.');
    }
    throw new Error(`Unable to fetch weather data (Error ${response.status}). Please try again later.`);
  }

  return response.json();
}

// ============================================================================
// Formatting Helpers
// ============================================================================

/**
 * Formats a Unix timestamp (seconds) in a city's local timezone using UTC projection.
 * @param {number} unixSeconds
 * @param {number} timezoneOffsetSeconds
 * @param {Intl.DateTimeFormatOptions} options
 * @returns {string}
 */
function formatCityTime(unixSeconds, timezoneOffsetSeconds, options) {
  const shiftedMs = (unixSeconds + timezoneOffsetSeconds) * 1000;
  const date = new Date(shiftedMs);
  return new Intl.DateTimeFormat('en-US', {
    ...options,
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Builds an ISO-8601 datetime string with the city's UTC offset for <time datetime="...">.
 * @param {number} unixSeconds
 * @param {number} timezoneOffsetSeconds
 * @returns {string}
 */
function toCityIsoString(unixSeconds, timezoneOffsetSeconds) {
  const shiftedDate = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
  const isoWithoutZ = shiftedDate.toISOString().slice(0, 19);

  const sign = timezoneOffsetSeconds >= 0 ? '+' : '-';
  const absOffset = Math.abs(timezoneOffsetSeconds);
  const hours = String(Math.floor(absOffset / 3600)).padStart(2, '0');
  const minutes = String(Math.floor((absOffset % 3600) / 60)).padStart(2, '0');

  return `${isoWithoutZ}${sign}${hours}:${minutes}`;
}

/**
 * Capitalizes the first letter of each word in a weather description.
 * @param {string} text
 * @returns {string}
 */
function capitalizeWords(text) {
  if (!text) return '--';
  return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Formats wind speed from m/s (OpenWeatherMap metric) to km/h.
 * @param {number} speedMetersPerSec
 * @returns {string}
 */
function formatWindSpeedKmh(speedMetersPerSec) {
  if (typeof speedMetersPerSec !== 'number' || Number.isNaN(speedMetersPerSec)) {
    return '--';
  }
  const kmh = Number((speedMetersPerSec * 3.6).toFixed(1));
  return `${kmh} km/h`;
}

/**
 * Formats visibility from meters to km.
 * @param {number} visibilityMeters
 * @returns {string}
 */
function formatVisibilityKm(visibilityMeters) {
  if (typeof visibilityMeters !== 'number' || Number.isNaN(visibilityMeters)) {
    return 'N/A';
  }
  const km = Number((visibilityMeters / 1000).toFixed(1));
  return `${km} km`;
}

// ============================================================================
// UI State & Rendering
// ============================================================================

function showError(message) {
  elements.errorMessage.textContent = message;
  elements.errorBanner.hidden = false;
}

function hideError() {
  elements.errorBanner.hidden = true;
}

function setLoading(isLoading, message = 'Fetching current weather...') {
  state.isLoading = isLoading;
  elements.searchBtn.disabled = isLoading;
  elements.loadingMessage.textContent = message;
  elements.loadingState.hidden = !isLoading;

  if (isLoading) {
    hideError();
    elements.emptyState.hidden = true;
    elements.weatherDashboard.hidden = true;
  }
}

/**
 * Applies a dynamic body theme class based on weather condition and day/night icon.
 * @param {Object} weatherCondition
 */
function applyWeatherTheme(weatherCondition) {
  document.body.classList.remove(...THEME_CLASSES);

  const iconCode = weatherCondition?.icon || '';
  const main = (weatherCondition?.main || '').toLowerCase();

  if (iconCode.endsWith('n')) {
    document.body.classList.add('theme-night');
    return;
  }

  switch (main) {
    case 'clear':
      document.body.classList.add('theme-clear');
      break;
    case 'clouds':
      document.body.classList.add('theme-clouds');
      break;
    case 'rain':
    case 'drizzle':
      document.body.classList.add('theme-rain');
      break;
    case 'thunderstorm':
      document.body.classList.add('theme-thunderstorm');
      break;
    case 'snow':
      document.body.classList.add('theme-snow');
      break;
    case 'mist':
    case 'smoke':
    case 'haze':
    case 'dust':
    case 'fog':
    case 'sand':
    case 'ash':
    case 'squall':
    case 'tornado':
      document.body.classList.add('theme-mist');
      break;
    default:
      document.body.classList.add('theme-clouds');
      break;
  }
}

/**
 * Populates the weather dashboard card with data from OpenWeatherMap.
 * @param {Object} data
 */
function renderWeather(data) {
  const condition = data.weather?.[0] || {};
  const timezoneOffset = typeof data.timezone === 'number' ? data.timezone : 0;
  const nowUnix = Math.floor(Date.now() / 1000);
  const description = capitalizeWords(condition.description || condition.main || 'Unknown');

  // Location & Local Date/Time
  elements.cityName.textContent = data.name || '--';
  elements.countryCode.textContent = data.sys?.country || '--';
  elements.localDatetime.textContent = formatCityTime(nowUnix, timezoneOffset, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  elements.localDatetime.setAttribute('datetime', toCityIsoString(nowUnix, timezoneOffset));

  // Primary Weather Visual & Temperatures
  if (condition.icon) {
    elements.weatherIcon.src = `${WEATHER_ICON_BASE_URL}/${condition.icon}@2x.png`;
    elements.weatherIcon.alt = description;
  }
  elements.mainTemp.textContent = Math.round(data.main.temp);
  elements.mainTempUnit.textContent = '°C';
  elements.weatherDescription.textContent = description;
  elements.feelsLikeTemp.textContent = Math.round(data.main.feels_like);
  elements.feelsLikeUnit.textContent = '°C';

  // 2x3 Weather Metrics
  elements.metricHumidity.textContent =
    typeof data.main?.humidity === 'number' ? `${data.main.humidity}%` : '--';
  elements.metricWind.textContent = formatWindSpeedKmh(data.wind?.speed);
  elements.metricPressure.textContent =
    typeof data.main?.pressure === 'number' ? `${data.main.pressure} hPa` : '--';
  elements.metricVisibility.textContent = formatVisibilityKm(data.visibility);

  const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
  elements.metricSunrise.textContent =
    typeof data.sys?.sunrise === 'number'
      ? formatCityTime(data.sys.sunrise, timezoneOffset, timeOptions)
      : '--';
  elements.metricSunset.textContent =
    typeof data.sys?.sunset === 'number'
      ? formatCityTime(data.sys.sunset, timezoneOffset, timeOptions)
      : '--';

  // Apply dynamic background theme & reveal dashboard
  applyWeatherTheme(condition);
  elements.emptyState.hidden = true;
  elements.weatherDashboard.hidden = false;
}

// ============================================================================
// Event Handlers
// ============================================================================

async function handleCitySearch(rawCity) {
  if (state.isLoading) return;

  const city = rawCity.trim();
  if (!city) {
    showError('Please enter a city name to search.');
    elements.cityInput.focus();
    return;
  }

  setLoading(true, `Fetching weather for ${city}...`);

  try {
    const data = await fetchWeatherByCity(city);
    state.weatherData = data;
    renderWeather(data);
    elements.cityInput.value = '';
  } catch (error) {
    showError(error.message || 'Something went wrong while fetching weather data.');
    if (state.weatherData) {
      elements.weatherDashboard.hidden = false;
    } else {
      elements.emptyState.hidden = false;
    }
  } finally {
    setLoading(false);
  }
}

elements.searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCitySearch(elements.cityInput.value);
});

elements.errorDismissBtn.addEventListener('click', () => {
  hideError();
});

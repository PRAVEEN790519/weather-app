// DOM elements
const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const useLocationBtn = document.getElementById('useLocationBtn');
const weatherDisplay = document.getElementById('weatherDisplay');
const cityName = document.getElementById('cityName');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weatherDescription');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');

// Weather codes mapping
const weatherCodes = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
};

// Event listeners
getWeatherBtn.addEventListener('click', handleCitySearch);
useLocationBtn.addEventListener('click', handleLocationSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleCitySearch();
    }
});

// Handle city search
async function handleCitySearch() {
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    showLoading();
    hideError();
    hideWeather();
    
    try {
        const coordinates = await getCityCoordinates(city);
        if (coordinates) {
            const weather = await getWeatherData(coordinates.lat, coordinates.lon);
            displayWeather(city, weather);
        } else {
            showError('City not found. Please check the spelling and try again.');
        }
    } catch (error) {
        showError('Failed to fetch weather data. Please try again.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

// Handle location search
async function handleLocationSearch() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    showLoading();
    hideError();
    hideWeather();
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                const weather = await getWeatherData(latitude, longitude);
                const city = await getCityName(latitude, longitude);
                displayWeather(city, weather);
            } catch (error) {
                showError('Failed to fetch weather data for your location');
                console.error('Error:', error);
            } finally {
                hideLoading();
            }
        },
        (error) => {
            hideLoading();
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    showError('Location access denied. Please allow location access.');
                    break;
                case error.POSITION_UNAVAILABLE:
                    showError('Location information unavailable.');
                    break;
                case error.TIMEOUT:
                    showError('Location request timed out.');
                    break;
                default:
                    showError('An unknown error occurred while getting location.');
            }
        },
        {
            timeout: 10000,
            enableHighAccuracy: true
        }
    );
}

// Get city coordinates from Open-Meteo Geocoding API
async function getCityCoordinates(cityName) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&country=IN&count=1`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            return {
                lat: data.results[0].latitude,
                lon: data.results[0].longitude
            };
        }
        return null;
    } catch (error) {
        throw new Error('Failed to get city coordinates');
    }
}

// Get weather data from Open-Meteo API
async function getWeatherData(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weathercode&timezone=auto`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.current) {
            return {
                temperature: data.current.temperature_2m,
                weatherCode: data.current.weathercode
            };
        }
        throw new Error('Invalid weather data received');
    } catch (error) {
        throw new Error('Failed to get weather data');
    }
}

// Get city name from coordinates (reverse geocoding)
async function getCityName(lat, lon) {
    const url = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${lat}&longitude=${lon}`;
    
    try {
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.name) {
            return data.name;
        }
        return 'Your Location';
    } catch (error) {
        return 'Your Location';
    }
}

// Display weather information
function displayWeather(city, weather) {
    cityName.textContent = city;
    temperature.textContent = `${Math.round(weather.temperature)}°C`;
    
    const description = weatherCodes[weather.weatherCode] || 'Unknown weather';
    weatherDescription.textContent = description;
    
    showWeather();
}

// UI helper functions
function showLoading() {
    loading.style.display = 'block';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showWeather() {
    weatherDisplay.style.display = 'block';
}

function hideWeather() {
    weatherDisplay.style.display = 'none';
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

function hideError() {
    errorMessage.style.display = 'none';
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Focus on city input for better UX
    cityInput.focus();
    
    // Clear any previous data
    hideWeather();
    hideError();
    hideLoading();
}); 
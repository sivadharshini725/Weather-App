document.addEventListener('DOMContentLoaded', function () {
    // API Configuration
    const API_KEY = 'a87d15a26bb6cbf15d348fb9f31e2ce2';
    const CURRENT_WEATHER_URL = `https://api.openweathermap.org/data/2.5/weather?appid=${API_KEY}&units=metric`;
    const FORECAST_URL = `https://api.openweathermap.org/data/2.5/forecast?appid=${API_KEY}&units=metric`;

    // DOM Elements
    const elements = {
        userLocation: document.getElementById("userLocation"),
        converter: document.getElementById("converter"),
        searchButton: document.getElementById("searchButton"),
        weatherIcon: document.querySelector(".weatherIcon"),
        temperature: document.querySelector(".temperature"),
        feelslike: document.querySelector(".feelslike"),
        description: document.querySelector(".description"),
        date: document.querySelector(".date"),
        city: document.querySelector(".city"),
        HValue: document.querySelector(".HValue"),
        WValue: document.querySelector(".WValue"),
        SRValue: document.getElementById("SRValue"),
        SSValue: document.getElementById("SSValue"),
        forecast: document.querySelector(".forecast")
    };

    // Utility Functions
    const formatDate = (timestamp) => {
        return new Date(timestamp * 1000).toLocaleDateString(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp * 1000).toLocaleTimeString([], {
            hour: '2-digit', minute: '2-digit'
        });
    };

    const convertTemp = (tempC, unit) => {
        return unit === 'f' ? (tempC * 9 / 5 + 32).toFixed(1) : tempC.toFixed(1);
    };

    // Weather Functions
    async function getWeather(location) {
        try {
            // Get current weather
            const currentRes = await fetch(`${CURRENT_WEATHER_URL}&q=${location}`);
            if (!currentRes.ok) throw new Error('Location not found');
            const currentData = await currentRes.json();

            // Get 5-day forecast
            const forecastRes = await fetch(`${FORECAST_URL}&q=${location}`);
            if (!forecastRes.ok) throw new Error('Forecast data unavailable');
            const forecastData = await forecastRes.json();

            return { current: currentData, forecast: forecastData };
        } catch (error) {
            console.error("API Error:", error);
            alert(error.message);
            return null;
        }
    }

    // Update Forecast
    function updateForecast(forecastData) {
        elements.forecast.innerHTML = '';

        // Get unique days (8 forecasts per day)
        const dailyForecasts = [];
        const processedDays = new Set();

        forecastData.list.forEach(item => {
            const date = new Date(item.dt * 1000).toLocaleDateString();
            if (!processedDays.has(date) && dailyForecasts.length < 5) {
                dailyForecasts.push(item);
                processedDays.add(date);
            }
        });

        // Create forecast items
        dailyForecasts.forEach(day => {
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                <div class="forecast-day">
                    ${new Date(day.dt * 1000).toLocaleDateString([], { weekday: 'short' })}
                </div>
                <div class="forecast-icon">
                    <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="${day.weather[0].description}">
                </div>
                <div class="forecast-temp">
                    <span>${Math.round(day.main.temp_max)}°</span>
                    <span>${Math.round(day.main.temp_min)}°</span>
                </div>
                <div class="forecast-desc">${day.weather[0].main}</div>
            `;
            elements.forecast.appendChild(forecastItem);
        });
    }

    // Update UI
    function updateUI(data, unit) {
        if (!data || !data.current) {
            alert("Weather data unavailable");
            return;
        }



        const current = data.current;

        // Current weather
        elements.city.textContent = `${current.name}, ${current.sys.country}`;
        elements.date.textContent = formatDate(current.dt);
        elements.weatherIcon.style.background = `url(https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png) center/contain no-repeat`;
        elements.temperature.textContent = `${convertTemp(current.main.temp, unit)}°${unit.toUpperCase()}`;
        elements.feelslike.textContent = `Feels like ${convertTemp(current.main.feels_like, unit)}°${unit.toUpperCase()}`;
        elements.description.textContent = current.weather[0].description;

        // Highlights
        elements.HValue.textContent = `${current.main.humidity}%`;
        elements.WValue.textContent = `${current.wind.speed} m/s`;
        elements.SRValue.textContent = formatTime(current.sys.sunrise);
        elements.SSValue.textContent = formatTime(current.sys.sunset);

        // Forecast
        updateForecast(data.forecast);
    }

    // Event Handlers
    async function handleSearch() {
        const location = elements.userLocation.value.trim();
        if (!location) {
            alert("Please enter a location");
            return;
        }

        const data = await getWeather(location);
        if (data) {
            updateUI(data, elements.converter.value);
        }
    }

    // Initialize App
    function initApp() {
        // Set default location to Delhi, India
        elements.userLocation.value = "Delhi";

        // Event listeners
        elements.searchButton.addEventListener('click', handleSearch);
        elements.userLocation.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleSearch();
        });
        elements.converter.addEventListener('change', () => {
            if (elements.city.textContent) {
                handleSearch();
            }
        });

        // Load default weather
        handleSearch();
    }

    initApp();
});
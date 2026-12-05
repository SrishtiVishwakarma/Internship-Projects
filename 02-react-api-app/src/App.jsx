
import { useState } from "react";
import "./App.css";

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Search city and fetch its weather
  const getWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter a city name.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // Step 1: Get city coordinates
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
      );

      if (!geoResponse.ok) {
        throw new Error("Unable to search for the city.");
      }

      const geoData = await geoResponse.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error("City not found. Try another city.");
      }

      const location = geoData.results[0];

      // Step 2: Fetch weather using coordinates
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
      );

      if (!weatherResponse.ok) {
        throw new Error("Unable to fetch weather data.");
      }

      const weatherData = await weatherResponse.json();

      setWeather({
        city: location.name,
        country: location.country,
        temperature: weatherData.current.temperature_2m,
        feelsLike: weatherData.current.apparent_temperature,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: weatherData.current.wind_speed_10m,
        condition: getWeatherCondition(weatherData.current.weather_code),
        time: weatherData.current.time
      });

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // Convert weather codes into readable descriptions
  const getWeatherCondition = (code) => {
    if (code === 0) return "Clear Sky";
    if (code === 1) return "Mainly Clear";
    if (code === 2) return "Partly Cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rainy";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snowy";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";

    return "Unknown Condition";
  };

  return (
    <div className="app">
      <div className="weather-container">

        <h1>Weather Dashboard</h1>
        <p className="subtitle">
          Check real-time weather conditions around the world.
        </p>

        <form onSubmit={getWeather} className="search-form">
          <input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {loading && <p className="message">Fetching weather data...</p>}

        {error && <p className="error">{error}</p>}

        {weather && (
          <div className="weather-card">

            <h2>
              {weather.city}, {weather.country}
            </h2>

            <p className="condition">{weather.condition}</p>

            <h1 className="temperature">
              {weather.temperature}°C
            </h1>

            <p className="feels">
              Feels like {weather.feelsLike}°C
            </p>

            <div className="weather-details">
              <div className="detail">
                <span>Humidity</span>
                <h3>{weather.humidity}%</h3>
              </div>

              <div className="detail">
                <span>Wind Speed</span>
                <h3>{weather.windSpeed} km/h</h3>
              </div>
            </div>

            <p className="updated">
              Weather time: {weather.time.replace("T", " ")}
            </p>

          </div>
        )}

        <footer>
          Weather data powered by Open-Meteo
        </footer>

      </div>
    </div>
  );
}

export default App;

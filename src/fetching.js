const API_BASE_URL = "https://api.weatherapi.com/v1";
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

export async function getForecastWeather(location) {
  const response = await fetch(
    `${API_BASE_URL}/forecast.json?key=${API_KEY}&q=${location}&days=3&lang=de`,
  );

  const weatherData = await response.json();

  return weatherData;
}

export async function searchCities(query) {
  const response = await fetch(
    `${API_BASE_URL}/search.json?key=${API_KEY}&q=${query}`,
  );

  const searchData = await response.json();

  return searchData;
}

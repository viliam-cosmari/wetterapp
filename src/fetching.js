const API_BASE_URL = "https://api.weatherapi.com/v1";
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

export async function getForecastWeather(location) {
  const response = await fetch(
    `${API_BASE_URL}/forecast.json?key=${API_KEY}&q=${location}&days=3&lang=de`,
  );

  const weatherData = await response.json();
  console.log(weatherData);

  return weatherData;
}

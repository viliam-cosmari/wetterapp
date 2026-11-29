import { getForecastWeather } from "./fetching";
import { rootElement } from "./main";
import { renderLoadingScreen } from "./loading";

export async function loadDetailView(city) {
  renderLoadingScreen(`Lade Wetter für ${city}...`);
  const weatherData = await getForecastWeather(city);
  renderDetailView(weatherData);
  // eventlistener registrieren
}

function renderDetailView(weatherForView) {
  rootElement.innerHTML = getHeaderHTML(weatherForView);
}

function getHeaderHTML(headerData) {
  return `<div class="current-weather">
            <h2 class="current-weather__location">${headerData.location.name}</h2>
            <h1 class="current-weather__temperature">${Math.round(headerData.current.temp_c)}°</h1>
            <p class="current-weather__condition">${headerData.current.condition.text}</p>
            <div class="current-weather__day-temperatures">
                <span class="current-weather__max-temperature"> H:${Math.round(headerData.forecast.forecastday[0].day.maxtemp_c)}°</span>
                <span class="current-weather__min-temperature">T:${Math.round(headerData.forecast.forecastday[0].day.mintemp_c)}°</span>
            </div>
        </div>`;
}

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
  rootElement.innerHTML =
    getHeaderHTML(weatherForView) + getTodayForecastHTML(weatherForView);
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

function getTodayForecastHTML(todayConditions) {
  const hourNow = new Date().getHours();
  const currentHourForecast =
    todayConditions.forecast.forecastday[0].hour[hourNow];
  const hourlyForecastHTML = todayConditions.forecast.forecastday[0].hour
    .slice(hourNow)
    .map(getHourHTML)
    .join("");
  return `<div class="today-forecast">
             <p class="today-forecast__conditions"> Heute
                ${todayConditions.forecast.forecastday[0].day.condition.text}. Wind bis zu ${todayConditions.forecast.forecastday[0].day.maxwind_kph} km/h.
             </p>
            <div class="today-forecast__hours">
                ${hourlyForecastHTML}
            </div>
        </div>`;
}

function getHourHTML(hourData) {
  const hour = hourData.time.split(" ")[1].split(":")[0];
  const currentHour = new Date().getHours();
  const entryHour = Number(hour);
  const timeLabel = entryHour === currentHour ? "Jetzt" : `${hour} Uhr`;

  return `<div class="hourly-forecast">
            <span class="hourly-forecast__time">${timeLabel}</span>
            <img src="${hourData.condition.icon}" alt="Wetter Icon" class="hourly-forecast__icon" />
            <span class="hourly-forecast__temperature">${Math.round(hourData.temp_c)}°</span>
         </div>`;
}

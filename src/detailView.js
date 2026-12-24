import { getForecastWeather } from "./fetching";
import { rootElement } from "./main";
import { renderLoadingScreen } from "./loading";
import { convertTo24Hour } from "./untils";
import { getConditionImagePath } from "./conditions";
import { loadMainMenu } from "./mainMenu";
import { addFavorite } from "./favorites";
import { isFavorite } from "./favorites";

export async function loadDetailView(cityId, cityName) {
  renderLoadingScreen(`Lade Wetter für ${cityName}...`);
  const weatherData = await getForecastWeather(`id:${cityId}`);
  renderDetailView(weatherData, cityId);
  registerEventListeners(weatherData, cityId);
}

function renderDetailView(weatherForView, cityId) {
  rootElement.innerHTML =
    '<div class="top-bar">' +
    getBackButtonHTML(weatherForView) +
    getFavoriteButtonHTML(weatherForView, cityId) +
    "</div>" +
    getHeaderHTML(weatherForView) +
    getTodayForecastHTML(weatherForView) +
    getThreeDayForecastHTML(weatherForView) +
    getStatsHTML(weatherForView);

  const conditionImage = getConditionImagePath(
    weatherForView.current.condition.code,
    weatherForView.current.is_day !== 1,
  );

  if (conditionImage) {
    rootElement.style = `--detail-condition-image: url(${conditionImage})`;
    rootElement.classList.add("show-background");
  }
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

function getTodayForecastHTML(forecastData) {
  const twoDayForecast = forecastData.forecast.forecastday[0].hour.concat(
    forecastData.forecast.forecastday[1].hour,
  );

  const hourNow = new Date().getHours();
  const hourlyForecastHTML = twoDayForecast
    .slice(hourNow, hourNow + 24)
    .map(getHourHTML)
    .join("");
  return `<div class="today-forecast">
             <p class="today-forecast__conditions"> Heute
                ${forecastData.forecast.forecastday[0].day.condition.text}. Wind bis zu ${forecastData.forecast.forecastday[0].day.maxwind_kph} km/h.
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

function getThreeDayForecastHTML(forecastData) {
  const dailyForecastHTML = forecastData.forecast.forecastday
    .map(getDailyForecastHTML)
    .join("");
  return `<div class="three-day-forecast">
              <p class="three-day-forecast__title">Vorhersage für die nächsten 3 Tage:</p>
              <div class="three-day-forecast__days">${dailyForecastHTML}</div>
          </div>`;
}

function getDailyForecastHTML(dayData, index) {
  const weekday = new Date(dayData.date).toLocaleDateString("de-DE", {
    weekday: "short",
  });

  const dayLabel = index === 0 ? "Heute" : `${weekday}`;

  return `<div class="daily-forecast">
              <span class="daily-forecast__weekday">${dayLabel}</span>
              <img src="${dayData.day.condition.icon}" alt="dayData.day.condition.text" class="daily-forecast__icon" />
              <span class="daily-forecast__highest-temp">H: ${Math.round(dayData.day.maxtemp_c)}°</span>
              <span class="daily-forecast__lowest-temp">T: ${Math.round(dayData.day.mintemp_c)}°</span>
              <span class="daily-forecast__wind">Wind ${dayData.day.maxwind_kph} km/h</span>
          </div>`;
}

function getStatsHTML(statsData) {
  return `<div class="stats">
  ${getStatHTML("Feuchtigkeit", `${statsData.current.humidity}%`)}
  ${getStatHTML("Gefühlt", `${statsData.current.feelslike_c}°`)}
  ${getStatHTML("Sonnenaufgang", `${convertTo24Hour(statsData.forecast.forecastday[0].astro.sunrise)} Uhr`)}
  ${getStatHTML("Sonnenuntergang", `${convertTo24Hour(statsData.forecast.forecastday[0].astro.sunset)} Uhr`)}
  ${getStatHTML("Niederschlag", `${statsData.forecast.forecastday[0].day.totalprecip_mm} mm`)}
  ${getStatHTML("UV-Index", `${statsData.forecast.forecastday[0].day.uv}`)}
          </div>`;
}

function getStatHTML(title, value) {
  return `<div class="stat">
              <span class="stat__title">${title}</span>
              <span class="stat__value">${value}</span>
            </div>`;
}

function getBackButtonHTML(weatherForView) {
  return `<button class="back-button"  aria-label="Zurück"> <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
</svg>
</button>`;
}

function getFavoriteButtonHTML(weatherData, cityId) {
  if (isFavorite(cityId)) {
    return "";
  }
  return `<button class="favorite-button" aria-label="Zu Favoriten hinzufügen"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
  <path stroke-linecap="round" stroke-linejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
</svg>
</button>`;
}

function registerEventListeners(weatherData, cityId) {
  const backButton = document.querySelector(".back-button");
  const favoriteButton = document.querySelector(".favorite-button");

  backButton.addEventListener("click", () => {
    loadMainMenu();
  });

  if (favoriteButton) {
    favoriteButton.addEventListener("click", () => {
      addFavorite(cityId);
      favoriteButton.remove();
    });
  }
}

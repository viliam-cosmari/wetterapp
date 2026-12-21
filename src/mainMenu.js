import { getConditionImagePath } from "./conditions";
import { loadDetailView } from "./detailView";
import { getForecastWeather } from "./fetching";
import { renderLoadingScreen } from "./loading";
import { rootElement } from "./main";
import { getFavorites, removeFavorite } from "./favorites";

export async function loadMainMenu() {
  rootElement.classList.remove("show-background");
  renderLoadingScreen("Lade Übersicht...");
  const data = await Promise.all(getFavorites().map(getForecastWeather));
  renderMainMenu(data);
}

export function renderMainMenu(data) {
  rootElement.innerHTML = `<div class="main-menu">
 
${getMenuHeaderHTML()}
${getCityListHTML(data)}
  
  </div>`;

  registerEventListener();
}

function getMenuHeaderHTML() {
  return `
    <div class="main-menu__heading">
        Wetter
        <button class="main-menu__edit">Bearbeiten</button>
    </div>

    <div class="main-menu__search-bar">
        <input
        type="text"
        placeholder="Tippe Stadt ein ..."
        class="main-menu__search-input"
        />
    </div>`;
}

function getCityListHTML(data) {
  const favoriteCityElements = [];

  for (let city of data) {
    const conditionImageMain = getConditionImagePath(
      city.current.condition.code,
      city.current.is_day !== 1,
    );

    const style = conditionImageMain
      ? `--condition-image: url(${conditionImageMain})`
      : "";

    const cityHTML = `
    
        <div
            class="city-wrapper"
            style="${style}">
            <button class="delete-button" aria-label="Löschen" data-city-name="${city.location.name}"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
</button>
            <div class="city" data-city-name="${city.location.name}">
            <div class="city__left-column">
                <h2 class="city__name">${city.location.name}</h2>
                <div class="city__country">${city.location.country}</div>
                <div class="city__condition">${city.current.condition.text}</div>
            </div>
            <div class="city__right-column">
                <div class="city__temperature">${Math.round(city.current.temp_c)}°</div>
                <div class="city__min-max-temperature">T:${Math.round(city.forecast.forecastday[0].day.mintemp_c)}°
                H:${Math.round(city.forecast.forecastday[0].day.maxtemp_c)}°
</div>
            </div>
            </div>
        </div>`;

    favoriteCityElements.push(cityHTML);
  }

  const favoriteCitiesHTML = favoriteCityElements.join("");

  return `   
    
  <div class="main-menu__cities-list">
      ${favoriteCitiesHTML}
    </div>`;
}

function registerEventListener() {
  const cities = document.querySelectorAll(".city");
  const deleteButtons = document.querySelectorAll(".delete-button");
  const editMenu = document.querySelector(".main-menu__edit");
  const menu = document.querySelector(".main-menu");

  editMenu.addEventListener("click", () => {
    menu.classList.toggle("edit-mode");
  });

  deleteButtons.forEach((deleteButton) => {
    deleteButton.addEventListener("click", () => {
      const cityName = deleteButton.getAttribute("data-city-name");

      removeFavorite(cityName);
      loadMainMenu();
    });
  });

  cities.forEach((card) => {
    card.addEventListener("click", () => {
      const cityName = card.getAttribute("data-city-name");

      loadDetailView(cityName);
    });
  });
}

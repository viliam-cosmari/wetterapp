import { getConditionImagePath } from "./conditions";
import { loadDetailView } from "./detailView";
import { getForecastWeather, searchCities } from "./fetching";
import { renderLoadingScreen } from "./loading";
import { rootElement } from "./main";
import { getFavorites, removeFavorite } from "./favorites";
import { Container } from "postcss";

export async function loadMainMenu() {
  rootElement.classList.remove("show-background");
  renderLoadingScreen("Lade Übersicht...");
  const data = await Promise.all(
    getFavorites().map((cityId) => getForecastWeather(`id:${cityId}`)),
  );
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
        <div class="main-menu__search-results"></div>
    </div>`;
}

function getCityListHTML(data) {
  const favoriteCityElements = [];

  for (let i = 0; i < data.length; i++) {
    const city = data[i];
    const cityId = getFavorites()[i];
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
            <button class="delete-button" aria-label="Löschen" data-city-id="${cityId}"><svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
</svg>
</button>
            <div class="city" data-city-name="${city.location.name}" data-city-id="${cityId}">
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

function getSearchResultsHTML(results) {
  const resultsList = [];

  for (let result of results) {
    const resultHTML = `
    <div class="search-result" data-city-name="${result.name}" data-city-id="${result.id}">
        <h3 class="search-result__name">${result.name}</h3>
        <p class="search-result__country">${result.country}</p>
    </div>`;

    resultsList.push(resultHTML);
  }

  const resultListText = resultsList.join("");
  return resultListText;
}

function registerEventListener() {
  const cities = document.querySelectorAll(".city");
  const deleteButtons = document.querySelectorAll(".delete-button");
  const editMenu = document.querySelector(".main-menu__edit");
  const menu = document.querySelector(".main-menu");
  const searchInput = document.querySelector(".main-menu__search-input");
  const searchResults = document.querySelector(".main-menu__search-results");
  const searchBar = document.querySelector(".main-menu__search-bar");
  let debounceTimer;

  searchInput.addEventListener("input", async () => {
    const query = searchInput.value.trim();

    if (query.length < 3) {
      clearTimeout(debounceTimer);
      searchResults.innerHTML = "";
      return;
    }

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(async () => {
      const results = await searchCities(query);
      searchResults.innerHTML = getSearchResultsHTML(results);
      const allSearchResults = document.querySelectorAll(".search-result");

      allSearchResults.forEach((searchResult) => {
        searchResult.addEventListener("click", () => {
          const cityName = searchResult.getAttribute("data-city-name");
          const cityId = searchResult.getAttribute("data-city-id");
          loadDetailView(cityId, cityName);
        });
      });
    }, 300);
  });

  editMenu.addEventListener("click", () => {
    menu.classList.toggle("edit-mode");
  });

  document.addEventListener("click", (event) => {
    if (!searchBar.contains(event.target)) {
      searchResults.classList.add("main-menu__search-results--hidden");
    }
  });

  searchInput.addEventListener("focus", () => {
    searchResults.classList.remove("main-menu__search-results--hidden");
  });

  deleteButtons.forEach((deleteButton) => {
    deleteButton.addEventListener("click", () => {
      const cityId = deleteButton.getAttribute("data-city-id");

      removeFavorite(cityId);
      loadMainMenu();
    });
  });

  cities.forEach((card) => {
    card.addEventListener("click", () => {
      const cityId = card.getAttribute("data-city-id");
      const cityName = card.getAttribute("data-city-name");

      loadDetailView(cityId, cityName);
    });
  });
}

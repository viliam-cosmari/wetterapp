export function getFavorites() {
  const savedCities = localStorage.getItem("favoriteCities");

  const storageCondition = savedCities ? JSON.parse(savedCities) : [];

  return storageCondition;
}

export function addFavorite(cityName) {
  const favoriteCities = getFavorites();
  if (!favoriteCities.includes(cityName)) {
    favoriteCities.push(cityName);
    localStorage.setItem("favoriteCities", JSON.stringify(favoriteCities));
  }
}

export function isFavorite(cityName) {
  const favoriteCities = getFavorites();

  return favoriteCities.includes(cityName);
}

export function removeFavorite(cityName) {
  let savedCities = getFavorites();

  savedCities = savedCities.filter((city) => city !== cityName);
  localStorage.setItem("favoriteCities", JSON.stringify(savedCities));
}

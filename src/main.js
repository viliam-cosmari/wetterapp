import { loadDetailView } from "./detailView";
import { getCurrentWeather } from "./fetching";

export const rootElement = document.getElementById("app");

const weatherData = await getCurrentWeather("Willingen");

loadDetailView(weatherData);

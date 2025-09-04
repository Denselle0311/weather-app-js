import { formattedDate, getCurrentTime } from "../util/date.js";
import { fToC } from "../util/unit.js";

const input = document.querySelector("#search-location-input");
const searchBtn = document.querySelector("#search-location-button");
const switchMetricBtn = document.querySelector(".switch-metric");

const weatherDisplay = document.querySelector(".weather-display");
const weatherAside = document.querySelector(".weather-aside");
const weatherContent = weatherDisplay?.querySelector(".weather-content");

const BASE_URL = "http://localhost:8000";
const LOCAL_WEATHER_KEY = "openweatherlocation";
const degree = "°";

let currentName = "";

searchBtn?.addEventListener("click", () => {
  // @ts-ignore
  const LOCATION = input?.value;

  console.log("fetching");

  getWeather(`${BASE_URL}/weather/${LOCATION}`)
    .then(displayWeather)
    .catch((err) => console.error(err));
});

switchMetricBtn?.addEventListener("click", (e) => {
  const currentMetric = getCurrentMetric();
  const newMetric = currentMetric == "celsius" ? "fahrenheit" : "celsius";

  setCurrentMetric(newMetric);
  updateMetric(newMetric);

  const currentData = getSessionWeather()[currentName];
  const temp = currentData.unit[newMetric].temp;
  const tempMax = currentData.unit[newMetric].tempMax;
  const tempMin = currentData.unit[newMetric].tempMin;
  const wind = currentData.unit[newMetric].wind;

  updateWeatherTemp(temp);
  updateTempMax(tempMax);
  updateTempMin(tempMin);
  updateWindSpeed(wind, newMetric);

  console.log(currentData);
  console.log(newMetric);
});

function getWeather(url) {
  return fetch(url).then((res) => {
    if (!res.ok) {
      return res
        .json()
        .catch((err) => new Error(err))
        .then((res) => {
          throw res;
        });
    }

    return res.json().then((data) => {
      const name = data.name;
      const localWeather = getSessionWeather();
      currentName = name;

      const newData = handleData(data);
      const currentData = localWeather[name];

      console.log("old-data");
      if (!newData) return null;
      if (currentData?.datetime == newData?.datetime) return currentData;

      localWeather[name] = newData;
      updateSessionWeather(localWeather);
      console.log("new-data");
      return newData;
    });
  });
}

function handleData(data) {
  console.log(data);
  if (!data) return null;

  const newData = {
    country: data.name,
    unit: {
      fahrenheit: {
        temp: data.main.temp.toFixed(),
        humidity: data.main.humidity,
        feelslike: data.main["feels_like"],
        tempMin: data.main["temp_min"],
        tempMax: data.main["temp_max"],
        cloud: data.clouds.all,
        wind: data.wind.speed,
      },
      celsius: {
        temp: fToC(data.main.temp).toFixed(),
        humidity: data.main.humidity,
        feelslike: fToC(data.main["feels_like"]).toFixed(2),
        tempMin: fToC(data.main["temp_min"]).toFixed(2),
        tempMax: fToC(data.main["temp_max"]).toFixed(2),
        cloud: data.clouds.all,
        wind: (data.wind.speed * 1.609).toFixed(2),
      },
    },
    weather: data.weather[0],
    datetime: data.dt * 1000, // 1000 milliseconds
    coord: data.coord,
  };

  return newData;
}

function displayWeather(data) {
  console.log("display data", data);
  const {
    country,
    unit: { fahrenheit, celsius },
    weather,
    coord,
    datetime,
  } = data;

  console.log("address", country);
  console.log("unit", fahrenheit, celsius);
  console.log("westher", weather);
  console.log("coord", coord);
  console.log(formattedDate(datetime));

  const metric = {
    celsius: "celsius",
    fahrenheit: "fahrenheit",
  };

  const currentMetric = getCurrentMetric();
  const temp = currentMetric == metric.celsius ? celsius : fahrenheit;

  updateMetric(currentMetric);
  renderWeatherDisplay({
    datetime,
    temp: temp.temp,
    country: country,
    icon: weather.icon,
  });

  const { description, humidity, cloud, wind, tempMax, tempMin } = temp;

  renderWeatherAside({
    description,
    humidity,
    cloud,
    wind,
    tempMax,
    tempMin,
  });
}

function renderWeatherDisplay({ temp, country, datetime, icon }) {
  // @ts-ignore
  weatherContent.querySelector(".weather-country").textContent =
    country || "n/a";
  // @ts-ignore
  const date = formattedDate(datetime);
  const startMinute = createMinuteTime(datetime);

  startMinute();
  setDate(" - " + date);
  updateWeatherTemp(temp);
  displayWeatherIcon(icon);
}

function renderWeatherAside({
  description,
  tempMax,
  tempMin,
  humidity,
  cloud,
  wind,
}) {
  const weatherDetail = weatherAside?.querySelector(".weather-detail");
  const weatherDescription = weatherDetail?.querySelector(
    ".weather-description"
  );
  const Weatherhumidity = weatherDetail?.querySelector(
    ".weather-humid .weather-num"
  );
  const WeatherCloud = weatherDetail?.querySelector(
    ".weather-cloud .weather-num"
  );
  const WeatherWind = weatherDetail?.querySelector(
    ".weather-wind .weather-num"
  );

  if (weatherDescription) weatherDescription.textContent = description;

  if (Weatherhumidity) Weatherhumidity.textContent = humidity + "%";

  if (WeatherCloud) WeatherCloud.textContent = cloud + "%";

  updateTempMax(tempMax);
  updateTempMin(tempMin);
  updateWindSpeed(wind, getCurrentMetric());
}

function updateWeatherTemp(temp) {
  const weatherTemp = weatherDisplay?.querySelector(".weather-temp");
  if (weatherTemp) weatherTemp.textContent = temp ? temp + degree : "n/a";
}

function updateTempMax(max) {
  const tempMaxEl = weatherAside?.querySelector(".temp-max .weather-num");
  if (tempMaxEl) tempMaxEl.textContent = max ? max + degree : "n/a";
}

function updateTempMin(min) {
  const tempMinEl = weatherAside?.querySelector(".temp-min .weather-num");
  if (tempMinEl) tempMinEl.textContent = min ? min + degree : "n/a";
}

function updateWindSpeed(spd, metric) {
  const unit = {
    celsius: "mph",
    fahrenheit: "km/h",
  };
  const wind = weatherAside?.querySelector(".weather-wind .weather-num");
  if (wind) wind.textContent = spd ? `${spd} ${unit[metric]}` : "n/a";
}

function setDate(date) {
  const weatherDate = weatherContent?.querySelector(
    ".weather-datetime .weather-date"
  );
  if (weatherDate && date) {
    weatherDate.textContent = date || "n/a";
  }
}

function createMinuteTime(initialMill) {
  let id = null;

  return () => {
    if (id) clearInterval(id);

    const updateClock = () => {
      const { time, inMilli } = getCurrentTime(initialMill);

      updateTime(time);
      changeBackgroud(inMilli);
      console.log("update", time);
    };

    updateClock();

    id = setInterval(updateClock, 60000);
  };
}

function updateTime(time) {
  const weatherTime = weatherContent?.querySelector(
    ".weather-datetime .weather-time"
  );
  if (weatherTime) weatherTime.textContent = time;
}

function changeBackgroud(timeMilli) {
  const main = document.querySelector(".main");
  const time = new Date(timeMilli).getHours();

  const isMorning = time >= 8 && time <= 11;
  const isAfternoon = time >= 12 && time <= 18;

  main?.classList.add(
    `${isMorning ? "morning" : isAfternoon ? "afternoon" : "evening"}`
  );
}

function getCurrentMetric() {
  // @ts-ignore
  return document.querySelector(".switch-metric").dataset.metric;
}

function setCurrentMetric(metric) {
  // @ts-ignore
  document.querySelector(".switch-metric").dataset.metric = metric;
}

function updateMetric(metric) {
  const metricIcon = document.querySelector(".metric-icon");
  // @ts-ignore
  if (metricIcon) metricIcon.src = `../src/images/${metric}-icon.png`;
}

function displayWeatherIcon(icon) {
  weatherContent?.querySelector(".weather-icon")?.remove();

  const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  const iconWeather = document.createElement("img");

  iconWeather.classList.add("weather-icon");
  iconWeather.src = iconUrl;

  weatherContent?.appendChild(iconWeather);
}

function getSessionWeather() {
  const localData = sessionStorage.getItem(LOCAL_WEATHER_KEY);
  const localWeather = localData ? JSON.parse(localData) : {};

  return localWeather;
}

function updateSessionWeather(data) {
  sessionStorage.setItem(LOCAL_WEATHER_KEY, JSON.stringify(data));
}

function initWeather(loc) {
  getWeather(`${BASE_URL}/weather/${loc}`)
    .then(displayWeather)
    .catch((err) => console.error(err));
  console.log("init weather");
}

window.addEventListener("DOMContentLoaded", () => initWeather("manila"));

// TODO: clean code

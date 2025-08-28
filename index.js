const PORT = process.env.PORT || 8000;
const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());

const OPEN_WEATHER_BASE_URL = process.env.OPEN_WEATHER_BASE_URL;
const OPEN_WEATHER_GEO_URL = process.env.OPEN_WEATHER_GEO_URL;
const OPEN_WEATHER_KEY = process.env.OPEN_WEATHER_KEY;

app.get("/", (req, res) => {
  res.send("welcome");
});

app.get("/weather/:location", (req, res, next) => {
  const LOCATION = req.params.location;
  console.log(req.params.location);

  getWeather(LOCATION, OPEN_WEATHER_BASE_URL, OPEN_WEATHER_KEY)
    .then((response) => {
      console.log("res", response);
      res.json(response);
    })
    .catch((err) => {
      next(err);
    });
});

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}..`);
});

function getWeather(location, url, key) {
  return axios.get(`${url}q=${location}&appid=${key}`).then((response) => {
    console.log(response.data);
    return response.data;
  });
}

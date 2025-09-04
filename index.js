const PORT = process.env.PORT || 8000;
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const rateLimiter = require("express-rate-limit");
require("dotenv").config();

const app = express();

// @ts-ignore
const limiter = rateLimiter({
  windowMS: 60 * 60 * 1000,
  limit: 15,
  legacyHeaders: false,
});

app.use(cors());
// app.use(limiter);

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

app.use(errorMiddleware);

function errorMiddleware(error, request, response, next) {
  const status = error.status ? error.status : 500;
  const message = status === 500 ? "Server error!!!" : error.message;
  const errors = error.error;
  const reason = error.response?.data;
  response.status(status).send({ status, message, reason, errors });
  console.error("reason", reason);
  console.error("status", status);
}

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}..`);
});

function getWeather(location, url, key) {
  return axios
    .get(`${url}q=${location}&units=imperial&appid=${key}`)
    .then((response) => {
    console.log(response.data);
    return response.data;
  });
}

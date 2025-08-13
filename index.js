const PORT = process.env.PORT || 8000;
const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

app.use(cors());

const API_KEY = process.env.VISUAL_CROSSING_KEY;
const API_BASE_URL =
  "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/";

app.get("/", (req, res) => {
  res.send("welcome");
});

app.get("/weather/:location", (req, res) => {
  const LOCATION = req.params.location;
  console.log(req.params.location);
  axios
    .get(`${API_BASE_URL}${LOCATION}/?key=${API_KEY}`)
    .then((response) => res.json(response.data))
    .catch((err) => console.error(err));
});

app.listen(PORT, () => {
  console.log(`Server running on port: ${PORT}..`);
});

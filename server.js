const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.static("."));

app.get("/api/weather", async (req, res) => {
  try {
    const city = req.query.city;

    if (!city) {
      return res.status(400).json({
        error: "Please provide a city name."
      });
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API key is not configured."
      });
    }

    const geocodeURL =
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`;

    const geocodeResponse = await fetch(geocodeURL);

    if (!geocodeResponse.ok) {
      return res.status(geocodeResponse.status).json({
        error: "Could not find that city."
      });
    }

    const geocodeData = await geocodeResponse.json();

    if (geocodeData.length === 0) {
      return res.status(404).json({
        error: `City "${city}" was not found.`
      });
    }

    const { lat, lon } = geocodeData[0];

    const weatherURL =
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`;

    const weatherResponse = await fetch(weatherURL);

    if (!weatherResponse.ok) {
      return res.status(weatherResponse.status).json({
        error: "Could not retrieve weather data."
      });
    }

    const weatherData = await weatherResponse.json();

    res.json(weatherData);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Something went wrong."
    });
  }
});

app.listen(PORT, () => {
  console.log(`Weather app running at http://localhost:${PORT}`);
});
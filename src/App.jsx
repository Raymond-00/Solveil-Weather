import { useState, useEffect } from "react";
import CurrentWeather from "./component/CurrentWeather";
import ForecastList from './component/ForecastList';
import MiniCalendar from  './component/MiniCalendar'
import { getBackground } from './theme'

const API_KEY = import.meta.env.VITE_WEATHER_KEY;


function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(pos.coords),
      reject,
      { timeout: 8000 },
    );
  });
}

async function findMyPlace() {
  const coords = await getPosition()
  const url = `https://api.openweathermap.org/geo/1.0/reverse?lat=${coords.latitude}&lon=${coords.longitude}&limit=1&appid=${API_KEY}`
  const res = await fetch(url)
  const data = await res.json()
  const found = data[0] ?? { name: 'Your location' }
  return { name: found.name, lat: coords.latitude, lon: coords.longitude }
}

function App() {
  const [city, setCity] = useState("");
  const [choices, setChoices] = useState([]);
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [forecast, setForecast] = useState(null);
  const [air, setAir] = useState(null)

  useEffect(() => {
  async function startup() {
    try {
      pickPlace(await findMyPlace())
      return
    } catch {
      // denied, timed out or unsupported: fall through to the saved city
    }
    try {
      const saved = localStorage.getItem('lastPlace')
      if (saved) pickPlace(JSON.parse(saved))
    } catch {
      // corrupted saved value: show the empty search instead
    }
  }
  startup()
}, [])

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setPlace(null);
    setWeather(null);
    setForecast(null);

    const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) {
      setError("Something went wrong. Try again.");
      return;
    }
    const data = await res.json();
    if (data.length === 0) {
      setError(`No city found for "${city}".`);
    }
    setChoices(data);
  }

  async function pickPlace(chosen) {
    setChoices([]);
    setPlace(chosen);

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${chosen.lat}&lon=${chosen.lon}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) {
      setError("Could not load the weather. Try again.");
      return;
    }
    setWeather(await res.json());
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${chosen.lat}&lon=${chosen.lon}&units=metric&appid=${API_KEY}`
      const forecastRes = await fetch(forecastUrl)
      if (forecastRes.ok) setForecast(await forecastRes.json())
        localStorage.setItem('lastPlace', JSON.stringify(chosen))

      const airUrl = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${chosen.lat}&lon=${chosen.lon}&appid=${API_KEY}`
      const airRes = await fetch(airUrl)
      if (airRes.ok) setAir(await airRes.json())

  }

async function handleLocate() {
  setError('')
  setChoices([])
  try {
    pickPlace(await findMyPlace())
  } catch (err) {
    setError(
      err.code === 1
        ? 'Location is blocked. Allow it in your browser site settings, or search for a city.'
        : 'Could not get your location. Try searching instead.'
    )
  }
}

  const background = weather
  ? getBackground(weather.weather[0].main, weather.weather[0].icon)
  : getBackground('Clear', '01n')

  return (
    <div className="app" style={{ background }}>
      <h1 className="brand">
        <img src="/logo.png" alt="" width="28" height="28" />
        <span>Solveil</span>
      </h1>
      <main className="container">
        <h1>Weather</h1>
        <form className="search" onSubmit={handleSubmit}>
          <input type="text" value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city"/>

          <button type="submit" className="btn">Search</button>
          <button type="button" className="btn btn-icon"
            onClick={handleLocate}
            aria-label="Use my location"
            title="Use my location">

            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="8" />
              <line x1="12" y1="1" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="23" />
              <line x1="1" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="23" y2="12" />

              {error && <p className="notice-error">{error}</p>}
            <ul className="choices"></ul>
            </svg>
          </button>
</form>
        {error && <p>{error}</p>}
        <ul>
          {choices.map((c) => (
            <li key={`${c.lat},${c.lon}`}>
              <button onClick={() => pickPlace(c)}>
                {c.name}, {c.state}, {c.country}
              </button>
            </li>
          ))}
        </ul>
        {weather && <CurrentWeather place={place} weather={weather} air={air} />}
        {forecast && <ForecastList forecast={forecast} />}
        {forecast && <MiniCalendar forecast={forecast} weather={weather} />}
      </main>
    </div>
  );
}

export default App;

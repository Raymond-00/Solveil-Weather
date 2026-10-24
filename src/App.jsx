import { useState, useEffect, useRef } from "react";
import CurrentWeather from "./component/CurrentWeather";
import ForecastList from './component/ForecastList';
import MiniCalendar from  './component/MiniCalendar'
import { getBackground } from './theme'
import { MapPin } from 'lucide-react'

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
  const [loading, setLoading] = useState(true)
  const latestRequest = useRef(0)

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
      if (saved) {
        pickPlace(JSON.parse(saved))
        return
      }
    } catch {
      // corrupted saved value: fall through to the empty search
    }
setLoading(false)
  }
  startup()
}, [])

async function handleSubmit(e) {
  e.preventDefault()
  const query = city.trim()
  if (!query) return
  setError('')
  setChoices([])
  setLoading(true)

  try {
    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
    )
    if (!res.ok) throw new Error('bad response')
    const data = await res.json()
    if (data.length === 0) setError(`No city found for "${query}".`)
    setChoices(data)
  } catch {
    setError('Could not search. Check your connection and try again.')
  } finally {
    setLoading(false)
  }
}

async function pickPlace(chosen) {
  const requestId = ++latestRequest.current
  setChoices([])
  setError('')
  setWeather(null)
  setForecast(null)
  setAir(null)
  setLoading(true)

  try {
    const query = `lat=${chosen.lat}&lon=${chosen.lon}&appid=${API_KEY}`
    const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?${query}&units=metric`)
    if (!res.ok) throw new Error('bad response')
    const data = await res.json()
    if (requestId !== latestRequest.current) return

    setPlace(chosen)
    setWeather(data)
    localStorage.setItem('lastPlace', JSON.stringify(chosen))

    const [forecastRes, airRes] = await Promise.all([
      fetch(`https://api.openweathermap.org/data/2.5/forecast?${query}&units=metric`),
      fetch(`https://api.openweathermap.org/data/2.5/air_pollution?${query}`),
    ])
    const forecastData = forecastRes.ok ? await forecastRes.json() : null
    const airData = airRes.ok ? await airRes.json() : null
    if (requestId !== latestRequest.current) return

    setForecast(forecastData)
    setAir(airData)
  } catch {
    if (requestId === latestRequest.current) {
      setError('Could not load the weather. Check your connection and try again.')
    }
  } finally {
    if (requestId === latestRequest.current) setLoading(false)
  }
} 

async function handleLocate() {
  setError('')
  setChoices([])
  setLoading(true)
  try {
    pickPlace(await findMyPlace())
  } catch (err) {
    setLoading(false)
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
      <main className="container">
        <h1 className="brand">
          <img src="/logo.png" alt="" width="28" height="28" />
          <span>Solveil</span>
        </h1>

        <form className="search" onSubmit={handleSubmit}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search for a city"
          />
          <button type="submit" className="btn">Search</button>
          <button
            type="button"
            className="btn btn-icon"
            onClick={handleLocate}
            aria-label="Use my location"
            title="Use my location"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="8" />
              <line x1="12" y1="1" x2="12" y2="4" />
              <line x1="12" y1="20" x2="12" y2="23" />
              <line x1="1" y1="12" x2="4" y2="12" />
              <line x1="20" y1="12" x2="23" y2="12" />
            </svg>
          </button>
        </form>

        {error && <p className="notice-error">{error}</p>}
        {loading && <p className="notice">Loading…</p>}

        {!weather && !loading && !error && choices.length === 0 && (
          <p className="notice">
            Search for a city, or tap the target icon to use your location.
          </p>
        )}

        {choices.length > 0 && (
          <ul className="choices">
            {choices.map((c) => (
              <li key={`${c.lat},${c.lon}`}>
                <button type="button" onClick={() => pickPlace(c)}>
                  <MapPin size={16} />
                  <span className="choice-name">{c.name}</span>
                  <span className="choice-meta">
                    {[c.state, c.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {weather && place && <CurrentWeather place={place} weather={weather} air={air} />}
        {forecast && weather && <ForecastList forecast={forecast} />}
        {forecast && weather && <MiniCalendar forecast={forecast} weather={weather} />}
      </main>
    </div>
  );
}

export default App;

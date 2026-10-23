import { useState } from 'react'

function App() {
  const [city, setCity] = useState('')

  return (
    <div>
      <h1>Weather</h1>
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Search for a city"
      />
      <p>You typed: {city}</p>
    </div>
  )
}

export default App
import  InfoCard from './InfoCard'

function dewPoint(temp, humidity) {
    const a = 17.62
    const b = 243.12
    const gamma = Math.log(humidity / 100) + (a * temp) / (b + temp)
    return (b * gamma) / (a - gamma)
}

const AQI_LABELS = ['Good', 'Fair', 'Moderate', 'Poor', 'Very poor']

function CurrentWeather({ place, weather, air }) {
    const condition = weather.weather[0]
    // weather.main.humidity

    // console.log(weather)
    // console.log(weather.weather)
    // console.log(weather.weather[0])
    // console.log(weather.weather[0].icon)

    const text = condition.description
const description = text.charAt(0).toUpperCase() + text.slice(1)

    return (
        <section className="current">
        <h2 className="place">{place.name}</h2>

        <div className="temp-row">
            <span className="temp">{Math.round(weather.main.temp)}°</span>
            <img
            className="icon"
            src={`https://openweathermap.org/img/wn/${condition.icon}@4x.png`}
            alt={condition.description}
            />
        </div>

        <p className="condition">{description}</p>
        <p className="feels">Feels like {Math.round(weather.main.feels_like)}°</p>

        <div className="details">
            <InfoCard title="Humidity" value={`${weather.main.humidity}%`} />
            <InfoCard title="Wind" value={`${Math.round(weather.wind.speed * 3.6)} km/h`} />
            <InfoCard title="Pressure" value={`${weather.main.pressure} mb`} />
            <InfoCard title="Visibility" value={`${weather.visibility / 1000} km`} />
            <InfoCard title="Dew point" value={`${Math.round(dewPoint(weather.main.temp, weather.main.humidity))}°`} />
            {air && (<InfoCard title="Air quality" value={`${AQI_LABELS[air.list[0].main.aqi - 1]} (${air.list[0].main.aqi}/5)`}/>
)}
        </div>
</section>
    )
}

export default CurrentWeather
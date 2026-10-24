import { groupByDay } from '../ForecastLog'

function ForecastList({ forecast }) {
    const days = groupByDay(forecast)

    return (
        <section className="card forecast">
            <h3 className="card-title">Forecast</h3>
            {days.map((day) => (
            <div className="forecast-row" key={day.key}>
                <span className="forecast-day">
                {new Date(day.key).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })}
                </span>
                <span className="forecast-rain">{Math.round(day.rain * 100)}%</span>
                <img className="forecast-icon" src={`https://openweathermap.org/img/wn/${day.icon}.png`} alt="" />
                <span className="forecast-temps">
                {Math.round(day.max)}° <span className="low">{Math.round(day.min)}°</span>
                </span>
            </div>
            ))}
        </section>
)
}

export default ForecastList
    import { useState } from 'react'
    import { groupByDay } from '../ForecastLog'

    const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

    function MiniCalendar({ forecast, weather }) {
        const byKey = {}
        for (const day of groupByDay(forecast)) byKey[day.key] = day

    // "Today" in the searched city's timezone, as 'YYYY-MM-DD'
            const todayKey = new Date((weather.dt + weather.timezone) * 1000)
            .toISOString()
            .slice(0, 10)
    const [todayYear, todayMonth] = todayKey.split('-').map(Number)

    const [view, setView] = useState({ year: todayYear, month: todayMonth - 1 })
    const [selected, setSelected] = useState(todayKey)

    function changeMonth(step) {
        setView((v) => {
        const d = new Date(Date.UTC(v.year, v.month + step, 1))
        return { year: d.getUTCFullYear(), month: d.getUTCMonth() }
        })
    }

    const first = new Date(Date.UTC(view.year, view.month, 1))
    const offset = first.getUTCDay() // 0 = Sunday: how many blank cells before day 1
    const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate()
    const cells = [
        ...Array(offset).fill(null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ]
    const title = first.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    })
    const picked = byKey[selected]

return (
    <section className="card calendar">
        <div className="calendar-head">
            <button className="cal-nav" onClick={() => changeMonth(-1)}>‹</button>
            <strong>{title}</strong>
            <button className="cal-nav" onClick={() => changeMonth(1)}>›</button>
        </div>

        <div className="calendar-grid">
        {WEEKDAYS.map((w, i) => (
            <div className="cal-weekday" key={i}>{w}</div>
        ))}

        {cells.map((d, i) => {
            if (d === null) return <div key={`empty-${i}`} />
            const key = `${view.year}-${String(view.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
            const info = byKey[key]
            return (
            <button
                key={key}
                className={`cal-day${key === todayKey ? ' today' : ''}${key === selected ? ' selected' : ''}`}
                onClick={() => setSelected(key)}
            >
                <span>{d}</span>
                {info && <small>{Math.round(info.max)}°</small>}
            </button>
            )
        })}
        </div>

        <p className="cal-detail">
        {picked ? (
            <>
            <img src={`https://openweathermap.org/img/wn/${picked.icon}.png`} alt="" />
            {Math.round(picked.max)}° / {Math.round(picked.min)}° · {Math.round(picked.rain * 100)}% chance of rain
            </>
        ) : (
            'No forecast for this day.'
        )}
        </p>
    </section>
    )
    }

    export default MiniCalendar
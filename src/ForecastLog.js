export

function groupByDay(forecast) {
    const days = {}
    for (const item of forecast.list) {
        const local = new Date((item.dt + forecast.city.timezone) * 1000)
        const key = local.toISOString().slice(0, 10)
        const hour = local.getUTCHours()

        if (!days[key]) {
        days[key] = {
            key,
            min: item.main.temp_min,
            max: item.main.temp_max,
            rain: item.pop,
            icon: item.weather[0].icon,
            bestHour: hour,
        }
        } else {
        const d = days[key]
        d.min = Math.min(d.min, item.main.temp_min)
        d.max = Math.max(d.max, item.main.temp_max)
        d.rain = Math.max(d.rain, item.pop)
        if (Math.abs(hour - 12) < Math.abs(d.bestHour - 12)) {
            d.bestHour = hour
            d.icon = item.weather[0].icon
        }
        }
    }
    return Object.values(days)
    
}


    const gradient = (top, mid, bottom) =>
    `linear-gradient(180deg, ${top} 0%, ${mid} 50%, ${bottom} 100%)`

    export function getBackground(main, icon) {
    // icon codes end in "d" for day or "n" for night, e.g. "10n"
    const night = icon ? icon.endsWith('n') : false
    const wet = ['Rain', 'Drizzle', 'Thunderstorm'].includes(main)

    if (wet) {
        return night
        ? gradient('#0a1020', '#18243b', '#233352')
        : gradient('#2e3b4e', '#46586f', '#62768d')
    }
    if (main === 'Clouds') {
        return night
        ? gradient('#0c1a4f', '#1a3a8a', '#12296b')
        : gradient('#4f6f91', '#7c9bb8', '#a9c0d4')
    }
    // clear sky, and anything unexpected
    return night
        ? gradient('#081457', '#1c4ec0', '#0a2670')
        : gradient('#1f6fe0', '#47a3f0', '#8fd3f8')
    }
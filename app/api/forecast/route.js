import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    let lat = searchParams.get('lat');
    let lon = searchParams.get('lon');
    let name = city;

    // 1. Geocoding or Reverse Geocoding
    if (city) {
        try {
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
            if (!geoRes.ok) throw new Error('Geocoding failed');
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                return NextResponse.json({ error: 'City not found' }, { status: 404 });
            }

            lat = geoData.results[0].latitude;
            lon = geoData.results[0].longitude;
            name = geoData.results[0].name;
        } catch (e) {
            return NextResponse.json({ error: 'Failed to find city coordinates' }, { status: 500 });
        }
    } else if (lat && lon) {
        try {
            // Reverse geocode to get city name from coordinates
            const revRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            if (revRes.ok) {
                const revData = await revRes.json();
                name = revData.city || revData.locality || revData.principalSubdivision || 'Unknown Location';
            }
        } catch (e) {
            console.error("Reverse geocoding failed", e);
        }
    } else {
        return NextResponse.json({ error: 'Provide city or lat/lon' }, { status: 400 });
    }

    // 2. Fetch Forecast from Open-Meteo
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=6`;

    try {
        const res = await fetch(url, { next: { revalidate: 300 } });
        if (!res.ok) throw new Error('Forecast API failed');
        const data = await res.json();

        // 3. Map Open-Meteo arrays into our expected format

        // Daily Forecast (Next 5 Days + Today)
        const daily = [];
        for (let i = 0; i < data.daily.time.length && i < 6; i++) {
            const dateObj = new Date(data.daily.time[i]);
            const wMain = wmoToMain(data.daily.weather_code[i]);
            daily.push({
                dt: Math.floor(dateObj.getTime() / 1000) + 43200, // Roughly Noon
                main: {
                    temp_min: data.daily.temperature_2m_min[i],
                    temp_max: data.daily.temperature_2m_max[i]
                },
                weather: [{ main: wMain }]
            });
        }

        // Hourly Forecast (Next 24 hours, jumping by 3h increments to match OpenWeatherMap)
        const hourly24 = [];
        const nowIndex = data.hourly.time.findIndex(t => new Date(t).getTime() > Date.now()); // Find upcoming hour
        const startIdx = nowIndex === -1 ? 0 : nowIndex;

        // Take 8 items stepping by 3 hours
        for (let i = startIdx; i < Math.min(startIdx + 24, data.hourly.time.length); i += 3) {
            const dateObj = new Date(data.hourly.time[i]);
            const wMain = wmoToMain(data.hourly.weather_code[i]);
            hourly24.push({
                dt: Math.floor(dateObj.getTime() / 1000),
                dt_txt: data.hourly.time[i],
                main: {
                    temp: data.hourly.temperature_2m[i]
                },
                pop: data.hourly.precipitation_probability[i] / 100, // Make it a ratio
                weather: [{ main: wMain }]
            });
        }

        return NextResponse.json({
            daily,
            hourly: hourly24.slice(0, 8), // Keep precisely 8 blocks (24 hours)
            city: name
        });
    } catch (e) {
        return NextResponse.json({ error: 'Failed to fetch forecast' }, { status: 500 });
    }
}

// Map WMO codes to OpenWeatherMap 'main' strings
function wmoToMain(code) {
    if (code === 0) return 'Clear';
    if (code === 1 || code === 2 || code === 3) return 'Clouds';
    if (code === 45 || code === 48) return 'Fog';
    if (code >= 51 && code <= 55) return 'Drizzle';
    if (code >= 61 && code <= 65) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Rain';
    if (code >= 85 && code <= 86) return 'Snow';
    if (code >= 95) return 'Thunderstorm';
    return 'Clear';
}

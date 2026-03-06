import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    let lat = searchParams.get('lat');
    let lon = searchParams.get('lon');
    let name = city;
    let country = '';
    let timezone = 'UTC';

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
            country = geoData.results[0].country_code;
            timezone = geoData.results[0].timezone;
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
                country = revData.countryCode || '';
            }
        } catch (e) {
            console.error("Reverse geocoding failed", e);
        }
    } else {
        return NextResponse.json({ error: 'Provide city or lat/lon' }, { status: 400 });
    }

    // 2. Fetch Current Weather & Air Quality from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10`;

    try {
        const [wRes, aqRes] = await Promise.all([
            fetch(weatherUrl, { next: { revalidate: 300 } }),
            fetch(aqUrl, { next: { revalidate: 300 } })
        ]);

        if (!wRes.ok) throw new Error('Weather API failed');
        const data = await wRes.json();
        const aqData = aqRes.ok ? await aqRes.json() : null;

        // 3. Map Open-Meteo format to exactly what our frontend expects
        const current = data.current;
        const daily = data.daily;
        const weatherMain = wmoToMain(current.weather_code);

        const formattedData = {
            name: name || 'Unknown Location',
            sys: {
                country: country || '',
                sunrise: Math.floor(new Date(daily.sunrise[0]).getTime() / 1000),
                sunset: Math.floor(new Date(daily.sunset[0]).getTime() / 1000),
            },
            dt: Math.floor(new Date(current.time).getTime() / 1000),
            timezone: data.utc_offset_seconds || 0,
            timezone_name: data.timezone,
            main: {
                temp: current.temperature_2m,
                feels_like: current.apparent_temperature,
                temp_min: daily.temperature_2m_min[0],
                temp_max: daily.temperature_2m_max[0],
                humidity: current.relative_humidity_2m,
                pressure: current.surface_pressure
            },
            weather: [{
                main: weatherMain.main,
                description: weatherMain.description,
                icon: current.is_day ? "01d" : "01n"
            }],
            wind: {
                speed: current.wind_speed_10m / 3.6,
                deg: current.wind_direction_10m
            },
            visibility: 10000,
            clouds: {
                all: current.weather_code > 0 ? 50 : 0
            },
            // Premium Data
            uv_index: daily.uv_index_max[0],
            aqi: aqData?.current?.us_aqi || 0,
            pm2_5: aqData?.current?.pm2_5 || 0
        };

        return NextResponse.json(formattedData);
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Failed to fetch weather data' }, { status: 500 });
    }
}

// Map WMO codes to OpenWeatherMap 'main' strings
function wmoToMain(code) {
    if (code === 0) return { main: 'Clear', description: 'clear sky' };
    if (code === 1 || code === 2 || code === 3) return { main: 'Clouds', description: 'partly cloudy' };
    if (code === 45 || code === 48) return { main: 'Fog', description: 'foggy' };
    if (code >= 51 && code <= 55) return { main: 'Drizzle', description: 'drizzle' };
    if (code >= 61 && code <= 65) return { main: 'Rain', description: 'rain' };
    if (code >= 71 && code <= 77) return { main: 'Snow', description: 'snow' };
    if (code >= 80 && code <= 82) return { main: 'Rain', description: 'rain showers' };
    if (code >= 85 && code <= 86) return { main: 'Snow', description: 'snow showers' };
    if (code >= 95) return { main: 'Thunderstorm', description: 'thunderstorm' };
    return { main: 'Clear', description: 'clear' };
}

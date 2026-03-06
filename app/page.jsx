'use client';

import { useState, useEffect, useCallback } from 'react';
import WeatherBackground from '../components/WeatherBackground';
import SearchBar from '../components/SearchBar';
import WeatherCard from '../components/WeatherCard';
import ForecastStrip from '../components/ForecastStrip';
import StatGrid from '../components/StatGrid';
import HourlyForecast from '../components/HourlyForecast';
import SavedLocations from '../components/SavedLocations';

export default function Home() {
    const [weather, setWeather] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [unit, setUnit] = useState('C');
    const [city, setCity] = useState('');

    const [activeView, setActiveView] = useState('main'); // 'main', 'hourly', 'saved'
    const [savedCities, setSavedCities] = useState([]);

    useEffect(() => {
        const saved = localStorage.getItem('weathernow_saved');
        if (saved) setSavedCities(JSON.parse(saved));
    }, []);

    // Dynamic Favicon & Title
    useEffect(() => {
        if (weather) {
            const condition = weather.weather?.[0]?.main || 'Clear';
            const icon = condition === 'Clear' ? '☀️' : (condition === 'Rain' ? '🌧️' : '☁️');
            document.title = `${displayTemp(weather.main.temp)}° ${weather.name} | WeatherNow`;

            // Create dynamic favicon
            const canvas = document.createElement('canvas');
            canvas.width = 32;
            canvas.height = 32;
            const ctx = canvas.getContext('2d');
            ctx.font = '24px serif';
            ctx.fillText(icon, 0, 24);

            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
                link = document.createElement('link');
                link.rel = 'icon';
                document.head.appendChild(link);
            }
            link.href = canvas.toDataURL();
        }
    }, [weather, unit]);

    const saveLocation = () => {
        if (!city || savedCities.includes(city)) return;
        const newSaved = [...savedCities, city];
        setSavedCities(newSaved);
        localStorage.setItem('weathernow_saved', JSON.stringify(newSaved));
    };

    const removeLocation = (cityName) => {
        const newSaved = savedCities.filter(c => c !== cityName);
        setSavedCities(newSaved);
        localStorage.setItem('weathernow_saved', JSON.stringify(newSaved));
    };

    const fetchWeather = useCallback(async (query) => {
        setLoading(true);
        setError('');
        setActiveView('main');

        try {
            const isCoords = typeof query === 'object';
            const weatherUrl = isCoords
                ? `/api/weather?lat=${query.lat}&lon=${query.lon}`
                : `/api/weather?city=${encodeURIComponent(query)}`;
            const forecastUrl = isCoords
                ? `/api/forecast?lat=${query.lat}&lon=${query.lon}`
                : `/api/forecast?city=${encodeURIComponent(query)}`;

            const [wRes, fRes] = await Promise.all([
                fetch(weatherUrl),
                fetch(forecastUrl),
            ]);

            const wData = await wRes.json();
            const fData = await fRes.json();

            if (!wRes.ok) throw new Error(wData.error || 'City not found');
            if (!fRes.ok) throw new Error(fData.error || 'Forecast unavailable');

            setWeather(wData);
            setForecast(fData);
            setCity(wData.name);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
                () => fetchWeather('London')
            );
        } else {
            fetchWeather('London');
        }
    }, [fetchWeather]);

    const toF = (c) => Math.round((c * 9) / 5 + 32);
    const displayTemp = (c) => (unit === 'C' ? Math.round(c) : toF(c));

    return (
        <main className="relative min-h-screen font-sans text-white overflow-x-hidden">
            <WeatherBackground condition={weather?.weather?.[0]?.main} dt={weather?.dt} sunrise={weather?.sys?.sunrise} sunset={weather?.sys?.sunset} />

            <div className="relative z-10 max-w-[600px] mx-auto px-5 pt-6 pb-12 flex flex-col gap-5 sm:px-4 sm:pt-4 sm:pb-10 sm:gap-4">

                {/* HEADER */}
                <header className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-2.5 cursor-pointer transition-transform active:scale-95" onClick={() => setActiveView('main')}>
                        <span className="text-[1.8rem]">⛅</span>
                        <span className="font-['Space_Grotesk'] text-[1.4rem] font-extrabold drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] sm:text-[1.2rem]">
                            WeatherNow
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            className="bg-white/10 border border-white/15 rounded-full w-11 h-11 flex items-center justify-center text-white/70 hover:bg-white/20 hover:text-white backdrop-blur-[20px] transition"
                            onClick={() => setActiveView('saved')}
                            title="Saved Locations"
                        >
                            <svg viewBox="0 0 24 24" fill={activeView === 'saved' ? 'white' : 'none'} stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                            </svg>
                        </button>
                        <button
                            className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-4 h-11 text-white/70 text-[0.95rem] font-semibold hover:bg-white/20 backdrop-blur-[20px] transition"
                            onClick={() => setUnit(u => u === 'C' ? 'F' : 'C')}
                        >
                            <span className={unit === 'C' ? 'text-white font-extrabold' : ''}>°C</span>
                            <span className="opacity-30">|</span>
                            <span className={unit === 'F' ? 'text-white font-extrabold' : ''}>°F</span>
                        </button>
                    </div>
                </header>

                {/* SAVED LOCATIONS VIEW */}
                {activeView === 'saved' && (
                    <SavedLocations
                        savedCities={savedCities}
                        onSelect={fetchWeather}
                        onRemove={removeLocation}
                        onClose={() => setActiveView('main')}
                    />
                )}

                {/* HOURLY FORECAST VIEW */}
                {activeView === 'hourly' && forecast?.hourly && (
                    <HourlyForecast
                        hourly={forecast.hourly}
                        displayTemp={displayTemp}
                        unit={unit}
                        onClose={() => setActiveView('main')}
                    />
                )}

                {/* MAIN WEATHER VIEW */}
                {activeView === 'main' && (
                    <>
                        <SearchBar onSearch={fetchWeather} loading={loading} currentCity={city} />

                        {error && (
                            <div className="p-4 px-5 bg-red-600/20 border border-red-600/40 rounded-2xl text-red-300 font-semibold flex items-center gap-2.5 backdrop-blur-[10px]">
                                <span>⚠️</span> {error}
                            </div>
                        )}

                        {loading && !weather && (
                            <div className="flex flex-col gap-5">
                                <div className="h-[280px] bg-white/5 border border-white/5 rounded-3xl animate-[shimmer_2s_infinite_linear]" />
                                <div className="h-[180px] bg-white/5 border border-white/5 rounded-3xl animate-[shimmer_2s_infinite_linear]" />
                            </div>
                        )}

                        {weather && !loading && (
                            <>
                                <WeatherCard
                                    weather={weather}
                                    displayTemp={displayTemp}
                                    unit={unit}
                                    isSaved={savedCities.includes(city)}
                                    onSave={saveLocation}
                                    onUnsave={() => removeLocation(city)}
                                />

                                <div className="flex justify-between items-end px-1">
                                    <h3 className="text-[1.1rem] font-semibold drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]">Today & Next 5 Days</h3>
                                    <button className="bg-transparent border-none text-white/70 font-medium text-[0.9rem] hover:text-white transition" onClick={() => setActiveView('hourly')}>
                                        24h Details →
                                    </button>
                                </div>

                                {forecast && <ForecastStrip forecast={forecast} displayTemp={displayTemp} />}
                                <StatGrid weather={weather} />
                            </>
                        )}
                    </>
                )}

                <footer className="text-center text-white/45 text-[0.8rem] mt-6">
                    <p>Data by <a href="https://openweathermap.org" target="_blank" rel="noopener" className="text-white/50 font-semibold hover:text-white transition">OpenWeatherMap</a></p>
                </footer>
            </div>
        </main>
    );
}

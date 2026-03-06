'use client';
import { useState, useEffect } from 'react';

const weatherEmoji = {
    Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️',
    Thunderstorm: '⛈️', Snow: '❄️', Mist: '🌫️', Fog: '🌫️', Haze: '🌫️',
};

export default function SavedLocations({ savedCities, onSelect, onRemove, onClose }) {
    const [cityData, setCityData] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadSavedCities() {
            if (savedCities.length === 0) {
                setLoading(false);
                return;
            }

            const data = {};
            await Promise.all(savedCities.map(async (city) => {
                try {
                    const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
                    if (res.ok) {
                        data[city] = await res.json();
                    }
                } catch (e) {
                    console.error('Failed to fetch', city);
                }
            }));

            setCityData(data);
            setLoading(false);
        }
        loadSavedCities();
    }, [savedCities]);

    return (
        <div className="p-6 min-h-[60vh] animate-[slideUp_0.4s_cubic-bezier(0.16,1,0.3,1)] glass">
            <div className="flex items-center justify-between mb-8">
                <button
                    className="bg-white/10 border border-white/10 rounded-full px-4 py-2 flex items-center gap-1.5 text-white font-semibold cursor-pointer transition hover:bg-white/20"
                    onClick={onClose}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[18px] h-[18px]">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                    Back
                </button>
                <h2 className="font-['Space_Grotesk'] text-[1.4rem] font-bold drop-shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
                    Manage Locations
                </h2>
                <div className="w-[85px]"></div> {/* Spacer */}
            </div>

            <div className="flex flex-col gap-4">
                {loading ? (
                    <div className="text-center p-10 text-white/70 flex items-center justify-center gap-3">
                        <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-[spin_0.7s_linear_infinite]"></span>
                        Loading saved locations...
                    </div>
                ) : savedCities.length === 0 ? (
                    <div className="text-center p-10">
                        <div className="text-[3rem] mb-4 opacity-50 grayscale">📍</div>
                        <p className="text-[1.1rem] font-semibold">No saved locations yet.</p>
                        <p className="text-[0.9rem] text-white/45 mt-2">Search for a city and click the bookmark icon to save it here.</p>
                    </div>
                ) : (
                    savedCities.map(city => {
                        const data = cityData[city];
                        if (!data) return null;

                        const emoji = weatherEmoji[data.weather[0]?.main] || '🌡️';
                        // Calculate local time for that city (approximate using timezone offset)
                        const localDate = new Date(new Date().getTime() + (data.timezone * 1000) + (new Date().getTimezoneOffset() * 60000));
                        const timeStr = localDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                        return (
                            <div
                                key={city}
                                className="group relative flex justify-between items-center p-5 px-6 cursor-pointer transition duration-200 hover:-translate-y-0.5 hover:bg-white/10 hover:border-white/20 glass-light sm:flex-col sm:items-start sm:gap-4"
                                onClick={() => onSelect(city)}
                            >
                                <div className="flex flex-col gap-1">
                                    <h3 className="font-['Space_Grotesk'] text-[1.4rem] font-bold">{city}</h3>
                                    <span className="text-white/70 text-[0.9rem] font-medium">{timeStr}</span>
                                </div>

                                <div className="flex items-center gap-4 mr-8 sm:mr-0 sm:self-end">
                                    <span className="text-[2.4rem] drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]">{emoji}</span>
                                    <span className="font-['Space_Grotesk'] text-[2.2rem] font-extrabold">{Math.round(data.main.temp)}°</span>
                                </div>

                                <button
                                    className="absolute right-4 top-4 w-7 h-7 rounded-full bg-red-600/20 border border-red-600/30 text-red-300 flex items-center justify-center cursor-pointer opacity-0 transition duration-200 group-hover:opacity-100 hover:bg-red-600/60 hover:text-white sm:opacity-100"
                                    onClick={(e) => { e.stopPropagation(); onRemove(city); }}
                                    title="Remove location"
                                >
                                    ✕
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

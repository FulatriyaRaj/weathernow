'use client';

const weatherEmoji = {
    Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️',
    Thunderstorm: '⛈️', Snow: '❄️', Mist: '🌫️', Fog: '🌫️', Haze: '🌫️',
};

export default function ForecastStrip({ forecast, displayTemp }) {
    if (!forecast?.daily) return null;

    return (
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
            {forecast.daily.map((item, i) => {
                const date = new Date(item.dt * 1000);
                const dayName = i === 0 ? 'Today' : date.toLocaleDateString([], { weekday: 'short' });
                const emoji = weatherEmoji[item.weather?.[0]?.main] || '🌡️';

                return (
                    <div key={item.dt} className={`flex-shrink-0 min-w-[90px] flex-1 flex flex-col items-center gap-2 p-4 px-2 transition duration-200 glass-light ${i === 0 ? 'bg-white/15 border-white/30' : ''}`}>
                        <span className="text-[0.85rem] font-bold text-white/70">{dayName}</span>
                        <span className="text-[2rem] drop-shadow-[0_4px_8px_rgba(0,0,0,0.3)]">{emoji}</span>
                        <div className="flex gap-2.5 items-center mt-1">
                            <span className="font-extrabold text-[1rem]">{displayTemp(item.main.temp_max)}°</span>
                            <span className="text-white/45 text-[0.9rem] font-semibold">{displayTemp(item.main.temp_min)}°</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

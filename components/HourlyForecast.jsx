'use client';

const weatherEmoji = {
    Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️',
    Thunderstorm: '⛈️', Snow: '❄️', Mist: '🌫️', Fog: '🌫️', Haze: '🌫️',
};

export default function HourlyForecast({ hourly, displayTemp, unit, onClose }) {
    // Find max/min temp for chart scaling
    const temps = hourly.map(item => displayTemp(item.main.temp));
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const range = maxTemp - minTemp || 1;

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
                    24-Hour Forecast
                </h2>
                <div className="w-[85px]"></div> {/* Spacer */}
            </div>

            <div className="overflow-x-auto pt-5 pb-2.5 scrollbar-hide" style={{ scrollbarWidth: 'none' }}>
                <div className="flex gap-3 h-[320px] px-4 min-w-max">
                    {hourly.map((item, i) => {
                        const temp = displayTemp(item.main.temp);
                        const heightPercent = ((temp - minTemp) / range) * 60 + 20; // scale 20% to 80% height

                        const date = new Date(item.dt * 1000);
                        const timeStr = date.toLocaleTimeString([], { hour: 'numeric', hour12: true });
                        const emoji = weatherEmoji[item.weather[0]?.main] || '🌡️';
                        const pop = Math.round(item.pop * 100); // Probability of precipitation

                        return (
                            <div key={item.dt} className="flex flex-col items-center w-[50px] h-full relative">
                                <span className="text-[0.8rem] text-white/70 font-semibold mb-2">{timeStr}</span>
                                <span className="text-[1.8rem] drop-shadow-[0_4px_6px_rgba(0,0,0,0.3)] mb-6 z-10">{emoji}</span>

                                {/* Visual Chart Bar */}
                                <div className="flex-1 w-8 relative flex items-end justify-center">
                                    <div className="absolute w-full text-center text-white font-extrabold text-[0.9rem] pb-2 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] z-10" style={{ bottom: `${heightPercent}%` }}>
                                        {temp}°
                                    </div>
                                    <div className="w-full bg-gradient-to-t from-white/10 to-white/60 rounded-t-2xl border border-b-0 border-white/20" style={{ height: `${heightPercent}%` }}></div>
                                </div>

                                <div className="text-[0.75rem] text-blue-300 flex items-center gap-0.5 mt-3 font-semibold">
                                    <span className="text-[0.7rem]">💧</span>
                                    {pop}%
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

'use client';

const weatherEmoji = {
    Clear: '☀️', Clouds: '☁️', Rain: '🌧️', Drizzle: '🌦️',
    Thunderstorm: '⛈️', Snow: '❄️', Mist: '🌫️', Fog: '🌫️', Haze: '🌫️',
};

export default function WeatherCard({ weather, displayTemp, unit, isSaved, onSave, onUnsave }) {
    const { name, sys, main, weather: conditions, timezone, dt } = weather;
    const condition = conditions?.[0];
    const emoji = weatherEmoji[condition?.main] || '🌡️';

    // Calculate Local Time for the searched city
    const getLocalTime = () => {
        // dt is the current UTC time from API, or we can use Date.now()
        // timezone is offset in seconds
        const utc = new Date().getTime() + (new Date().getTimezoneOffset() * 60000);
        const cityTime = new Date(utc + (1000 * timezone));
        return cityTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const timeStr = getLocalTime();

    return (
        <div className="p-8 animate-[slideUp_0.6s_cubic-bezier(0.16,1,0.3,1)] glass-heavy">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="font-['Space_Grotesk'] text-[clamp(1.8rem,5vw,2.8rem)] font-extrabold drop-shadow-[0_4px_16px_rgba(0,0,0,0.4)] leading-[1.1]">
                        {name}
                    </h1>
                    <div className="flex items-center gap-2 mt-2">
                        <span className="text-white/70 text-[1rem] font-medium">{sys?.country}</span>
                        <span className="w-1 h-1 bg-white/30 rounded-full"></span>
                        <div className="flex items-center gap-1.5 bg-white/10 px-2 py-0.5 rounded-full border border-white/5">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                            <span className="text-[0.85rem] font-bold text-white/90">{timeStr}</span>
                        </div>
                    </div>
                </div>
                <button
                    className={`w-11 h-11 rounded-full flex items-center justify-center border transition duration-200 cursor-pointer ${isSaved ? 'bg-white/90 text-[#0d1117] border-transparent hover:bg-white' : 'bg-white/10 border-white/20 text-white hover:bg-white/20 hover:scale-105'}`}
                    onClick={isSaved ? onUnsave : onSave}
                    title={isSaved ? "Remove from saved" : "Save location"}
                >
                    <svg viewBox="0 0 24 24" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-5 h-5">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                    </svg>
                </button>
            </div>

            <div className="flex items-center gap-6 mb-8 sm:gap-4">
                <div>
                    <span className="text-[6rem] drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] leading-none sm:text-[4.5rem]">{emoji}</span>
                </div>
                <div>
                    <span className="font-['Space_Grotesk'] text-[clamp(5rem,15vw,7rem)] font-extrabold leading-none drop-shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
                        {displayTemp(main.temp)}°
                    </span>
                </div>
            </div>

            <div>
                <p className="capitalize text-[1.25rem] font-medium mb-2">{condition?.description}</p>
                <div className="flex flex-wrap gap-y-2 text-white/70 text-[1rem]">
                    <span>Feels like <strong className="text-white font-bold">{displayTemp(main.feels_like)}°</strong></span>
                    <span className="mx-3 opacity-30">·</span>
                    <span>H: <strong className="text-white font-bold">{displayTemp(main.temp_max)}°</strong></span>
                    <span className="mx-3 opacity-0"></span>
                    <span>L: <strong className="text-white font-bold">{displayTemp(main.temp_min)}°</strong></span>
                </div>
            </div>
        </div>
    );
}

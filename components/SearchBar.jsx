'use client';
import { useState } from 'react';

export default function SearchBar({ onSearch, loading, currentCity }) {
    const [input, setInput] = useState('');
    const [geoLoading, setGeoLoading] = useState(false);

    const handleSubmit = (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (input.trim()) {
            onSearch(input.trim());
            setInput('');
        }
    };

    const handleGeolocate = () => {
        setGeoLoading(true);
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            setGeoLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setGeoLoading(false);
                onSearch({ lat: pos.coords.latitude, lon: pos.coords.longitude });
            },
            (err) => {
                setGeoLoading(false);
                let msg = "Could not get your location.";
                if (err.code === 1) msg = "Location permission denied. Please enable location access in your browser settings.";
                else if (err.code === 2) msg = "Location information is unavailable.";
                else if (err.code === 3) msg = "Location request timed out.";
                alert(msg);
                console.error("Geolocation error:", err);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    };

    const hasInput = input.trim().length > 0;
    const isFetching = loading || geoLoading;

    return (
        <div className="rounded-full p-2 glass w-full max-w-full overflow-hidden">
            <form className="flex gap-2.5 w-full" onSubmit={handleSubmit}>
                <div className="flex-1 flex items-center gap-3 bg-black/20 rounded-full px-4 sm:px-3 min-w-0">
                    <svg className="w-[18px] h-[18px] shrink-0 text-white/45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                    </svg>
                    <input
                        className="w-full bg-transparent border-none outline-none text-white text-[1rem] py-4 font-sans placeholder:text-white/45 min-w-0"
                        type="text"
                        placeholder="Search for a city..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isFetching}
                    />
                    {input && (
                        <button type="button" className="shrink-0 bg-transparent border-none text-white/45 text-[0.8rem] cursor-pointer hover:text-white/70" onClick={() => setInput('')}>✕</button>
                    )}
                </div>

                <button
                    className={`w-[52px] h-[52px] rounded-full shrink-0 border border-white/10 text-white cursor-pointer flex items-center justify-center transition focus:outline-none ${hasInput ? 'bg-indigo-500 hover:bg-indigo-600 shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-white/10 hover:bg-white/20'}`}
                    type={hasInput ? "submit" : "button"}
                    onClick={hasInput ? undefined : handleGeolocate}
                    title={hasInput ? "Search city" : "Use my location"}
                    disabled={isFetching}
                >
                    {isFetching ? (
                        <svg className="w-5 h-5 animate-spin text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                        </svg>
                    ) : hasInput ? (
                        <svg className="w-5 h-5 ml-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                        </svg>
                    ) : (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="2" x2="12" y2="6"></line>
                            <line x1="12" y1="18" x2="12" y2="22"></line>
                            <line x1="4" y1="12" x2="8" y2="12"></line>
                            <line x1="16" y1="12" x2="20" y2="12"></line>
                        </svg>
                    )}
                </button>
            </form>
        </div>
    );
}

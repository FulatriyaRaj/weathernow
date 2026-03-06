'use client';

export default function SunriseVisualizer({ sunrise, sunset, dt }) {
    // Current progress: 0 at sunrise, 1 at sunset
    const s = sunrise;
    const e = sunset;
    const now = dt;

    const totalDaylight = e - s;
    const currentDaylight = now - s;
    let progress = currentDaylight / totalDaylight;

    // Clamp progress between 0 and 1
    progress = Math.max(0, Math.min(1, progress));

    const isDay = now >= s && now <= e;

    // Arc logic: Semi-circle
    // Path: M 10,90 A 40,40 0 0 1 90,90
    // Radius = 40, Center = (50, 90)
    // Angle: 180 to 0 degrees
    const angle = 180 - (progress * 180);
    const rad = (angle * Math.PI) / 180;
    const sunX = 50 + 40 * Math.cos(rad);
    const sunY = 90 - 40 * Math.sin(rad);

    const formatTime = (unix) => {
        return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="p-5 glass-light rounded-3xl flex flex-col gap-4 overflow-hidden relative">
            <div className="flex justify-between items-center px-1">
                <span className="text-[0.75rem] font-bold text-white/50 uppercase tracking-widest">Sun Track</span>
                <span className="text-[0.7rem] font-bold bg-white/10 px-2 py-0.5 rounded-full text-white/70">
                    {isDay ? 'Day' : 'Night'}
                </span>
            </div>

            <div className="relative h-24 mb-2">
                <svg viewBox="0 0 100 100" className="w-full h-32 absolute -top-4">
                    {/* Horizon Line */}
                    <line x1="10" y1="90" x2="90" y2="90" stroke="rgba(255,255,255,0.1)" strokeWidth="1" strokeDasharray="2 2" />

                    {/* Arc path */}
                    <path
                        d="M 10,90 A 40,40 0 0 1 90,90"
                        fill="none"
                        stroke="rgba(255,255,255,0.15)"
                        strokeWidth="2"
                    />

                    {/* Active Progress Path */}
                    {isDay && (
                        <path
                            d={`M 10,90 A 40,40 0 0 1 ${sunX},${sunY}`}
                            fill="none"
                            stroke="url(#sunGradient)"
                            strokeWidth="3"
                        />
                    )}

                    {/* Sun Icon */}
                    {isDay && (
                        <g>
                            <circle cx={sunX} cy={sunY} r="4" fill="#fbbf24" style={{ filter: 'drop-shadow(0 0 5px #f59e0b)' }}>
                                <animate attributeName="r" values="4;5;4" dur="2s" repeatCount="indefinite" />
                            </circle>
                        </g>
                    )}

                    <defs>
                        <linearGradient id="sunGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#ef4444" />
                            <stop offset="50%" stopColor="#fbbf24" />
                            <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>

            <div className="flex justify-between items-end mt-2">
                <div className="flex flex-col">
                    <span className="text-[0.6rem] text-white/40 font-bold uppercase">Sunrise</span>
                    <span className="text-[0.85rem] font-bold text-white">{formatTime(sunrise)}</span>
                </div>

                {isDay && (
                    <div className="flex flex-col items-center">
                        <span className="text-[0.6rem] text-white/40 font-bold uppercase tracking-widest mb-1">Position</span>
                        <div className="text-[0.7rem] font-bold text-amber-300 flex items-center gap-1.5">
                            <span className="animate-pulse">●</span>
                            {Math.round(progress * 100)}% Through
                        </div>
                    </div>
                )}

                <div className="flex flex-col items-end">
                    <span className="text-[0.6rem] text-white/40 font-bold uppercase">Sunset</span>
                    <span className="text-[0.85rem] font-bold text-white">{formatTime(sunset)}</span>
                </div>
            </div>
        </div>
    );
}

'use client';
import { useMemo } from 'react';

function getGradient(condition, dt, sunrise, sunset) {
    const isNight = dt && sunrise && sunset ? (dt < sunrise || dt > sunset) : false;

    if (isNight) {
        if (condition?.toLowerCase().includes('rain') || condition?.toLowerCase().includes('storm')) {
            return 'linear-gradient(180deg, #0d1117 0%, #161b22 40%, #21262d 100%)';
        }
        return 'linear-gradient(180deg, #111424 0%, #1c2142 40%, #2a2d5c 100%)';
    }

    const cond = condition?.toLowerCase() || '';
    if (cond.includes('clear')) {
        return 'linear-gradient(180deg, #2b7cee 0%, #5ca1ff 50%, #b3d4ff 100%)';
    }
    if (cond.includes('cloud')) {
        return 'linear-gradient(180deg, #4A5568 0%, #718096 50%, #A0AEC0 100%)';
    }
    if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('storm')) {
        return 'linear-gradient(180deg, #1A202C 0%, #2D3748 50%, #4A5568 100%)';
    }
    if (cond.includes('snow')) {
        return 'linear-gradient(180deg, #E2E8F0 0%, #EDF2F7 50%, #FFFFFF 100%)';
    }
    if (cond.includes('mist') || cond.includes('fog') || cond.includes('haze')) {
        return 'linear-gradient(180deg, #718096 0%, #A0AEC0 50%, #CBD5E0 100%)';
    }
    return 'linear-gradient(180deg, #2b7cee 0%, #764ba2 100%)';
}

function getParticles(condition, isNight) {
    const cond = condition?.toLowerCase() || '';
    if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('storm')) return 'rain';
    if (cond.includes('snow')) return 'snow';
    if (cond.includes('clear') && isNight) return 'stars';
    return 'none';
}

export default function WeatherBackground({ condition, dt, sunrise, sunset }) {
    const gradient = useMemo(
        () => getGradient(condition, dt, sunrise, sunset),
        [condition, dt, sunrise, sunset]
    );
    const isNight = dt && sunrise && sunset ? (dt < sunrise || dt > sunset) : false;
    const particles = getParticles(condition, isNight);
    const isRain = particles === 'rain';

    return (
        <div className={`fixed inset-0 -z-10 transition-[background] duration-[1.5s] ease-in-out ${isRain ? 'is-raining' : ''}`} style={{ background: gradient }}>
            {/* Overlay */}
            <div className={`absolute inset-0 ${isRain ? 'bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.2)_0%,rgba(0,0,0,0.8)_100%)]' : 'bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]'}`} />

            {!isRain && (
                <div className={`absolute rounded-full transition-all duration-[2s] ease-in-out ${isNight ? 'w-[90px] h-[90px] bg-[radial-gradient(circle,#f0f0ff_0%,#c8d8f0_60%,rgba(160,184,224,0)_100%)] top-[10%] right-[15%] shadow-[0_0_40px_15px_rgba(180,200,255,0.2)] animate-[moonGlow_6s_ease-in-out_infinite]' : 'w-[120px] h-[120px] bg-[radial-gradient(circle,#fff7a1_0%,#ffd700_40%,rgba(255,140,0,0)_100%)] top-[10%] right-[15%] shadow-[0_0_60px_20px_rgba(255,200,0,0.3),0_0_120px_40px_rgba(255,200,0,0.15)] animate-[sunPulse_4s_ease-in-out_infinite]'}`} />
            )}

            {condition?.toLowerCase().includes('cloud') && !isRain && (
                <div className="absolute inset-0 opacity-60 pointer-events-none">
                    {/* Cloud 1 */}
                    <div className="absolute rounded-[50px] bg-white/40 w-[250px] h-[80px] top-[15%] -left-[300px] animate-[cloudFloat_35s_linear_infinite]">
                        <div className="absolute rounded-full bg-white/40 w-[120px] h-[100px] -top-[50px] left-[40px]" />
                        <div className="absolute rounded-full bg-white/40 w-[90px] h-[80px] -top-[30px] left-[130px]" />
                    </div>
                    {/* Cloud 2 */}
                    <div className="absolute rounded-[50px] bg-white/40 w-[180px] h-[60px] top-[30%] -left-[200px] animate-[cloudFloat_45s_linear_infinite_15s] opacity-70">
                        <div className="absolute rounded-full bg-white/40 w-[90px] h-[75px] -top-[40px] left-[30px]" />
                    </div>
                    {/* Cloud 3 */}
                    <div className="absolute rounded-[50px] bg-white/40 w-[140px] h-[45px] top-[10%] -left-[150px] animate-[cloudFloat_25s_linear_infinite_5s] opacity-50">
                        <div className="absolute rounded-full bg-white/40 w-[70px] h-[60px] -top-[30px] left-[20px]" />
                    </div>
                </div>
            )}

            {isRain && (
                <div className="absolute inset-0 opacity-60 pointer-events-none">
                    <div className="absolute rounded-[50px] bg-[#282d3c]/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)] w-[250px] h-[80px] top-[15%] -left-[300px] animate-[cloudFloat_35s_linear_infinite]">
                        <div className="absolute rounded-full bg-[#282d3c]/80 w-[120px] h-[100px] -top-[50px] left-[40px]" />
                        <div className="absolute rounded-full bg-[#282d3c]/80 w-[90px] h-[80px] -top-[30px] left-[130px]" />
                    </div>
                    <div className="absolute rounded-[50px] bg-[#282d3c]/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)] w-[180px] h-[60px] top-[30%] -left-[200px] animate-[cloudFloat_45s_linear_infinite_15s] opacity-70">
                        <div className="absolute rounded-full bg-[#282d3c]/80 w-[90px] h-[75px] -top-[40px] left-[30px]" />
                    </div>
                </div>
            )}

            {particles === 'rain' && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 50 }).map((_, i) => (
                        <div key={i} className="absolute -top-[20px] w-[2px] h-[25px] bg-gradient-to-b from-transparent to-[#aed6f1]/60 animate-[fall_linear_infinite]" style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random()}s`,
                            animationDuration: `${0.5 + Math.random() * 0.4}s`,
                        }} />
                    ))}
                </div>
            )}

            {particles === 'snow' && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 40 }).map((_, i) => (
                        <div key={i} className="absolute -top-[30px] text-white opacity-70 animate-[snowfall_linear_infinite]" style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${4 + Math.random() * 4}s`,
                            fontSize: `${0.4 + Math.random() * 0.8}rem`,
                        }}>❄</div>
                    ))}
                </div>
            )}

            {particles === 'stars' && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 60 }).map((_, i) => (
                        <div key={i} className="absolute bg-white rounded-full animate-[twinkle_ease-in-out_infinite]" style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 70}%`,
                            width: `${1 + Math.random() * 2}px`,
                            height: `${1 + Math.random() * 2}px`,
                            animationDelay: `${Math.random() * 4}s`,
                        }} />
                    ))}
                </div>
            )}
        </div>
    );
}

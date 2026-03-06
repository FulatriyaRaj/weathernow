import StatGauge from './StatGauge';
import SunriseVisualizer from './SunriseVisualizer';

export default function StatGrid({ weather }) {
    const { main, wind, visibility, clouds, sys, dt, uv_index, aqi } = weather;

    const stats = [
        {
            icon: '💧',
            label: 'Humidity',
            value: `${main.humidity}%`,
            bar: main.humidity,
            barColor: '#60a5fa',
        },
        {
            icon: '💨',
            label: 'Wind',
            value: `${Math.round(wind.speed * 3.6)} km/h`,
            sub: wind.deg !== undefined ? `${getWindDir(wind.deg)}` : '',
            bar: Math.min((wind.speed * 3.6) / 50 * 100, 100),
            barColor: '#34d399',
        }
    ];

    return (
        <div className="flex flex-col gap-4">
            {/* Row 1: Sunrise & Sunset Visualizer */}
            <SunriseVisualizer sunrise={sys.sunrise} sunset={sys.sunset} dt={dt} />

            {/* Row 2: Premium Gauges */}
            <div className="grid grid-cols-2 gap-4">
                <StatGauge label="Air Quality" value={Math.round(aqi)} max={200} unit="AQI" color={aqi > 100 ? '#f87171' : (aqi > 50 ? '#fbbf24' : '#34d399')} />
                <StatGauge label="UV Index" value={Math.round(uv_index)} max={12} unit="UV" color={uv_index > 8 ? '#f87171' : (uv_index > 5 ? '#fbbf24' : '#34d399')} />
            </div>

            {/* Row 3: Standard Stats */}
            <div className="grid grid-cols-2 gap-4">
                {stats.map((s) => (
                    <div key={s.label} className="p-5 glass-light rounded-3xl group transition-all hover:bg-white/10">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-[1.2rem]">{s.icon}</span>
                            <span className="text-[0.7rem] text-white/50 font-black uppercase tracking-widest">{s.label}</span>
                        </div>
                        <div className="text-[1.3rem] font-black text-white mb-3">
                            {s.value}
                            {s.sub && <span className="text-[0.8rem] text-white/50 font-bold ml-1">{s.sub}</span>}
                        </div>
                        <div className="h-[4px] bg-white/10 rounded-full overflow-hidden">
                            <div
                                className="h-full rounded-full transition-all duration-1000 shadow-[0_0_10px_currentColor]"
                                style={{ width: `${s.bar}%`, background: s.barColor, color: s.barColor }}
                            />
                        </div>
                    </div>
                ))}
            </div>

            {/* Mini Stats Row */}
            <div className="grid grid-cols-2 gap-4">
                <div className="p-4 glass-light rounded-3xl flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[0.65rem] font-bold text-white/40 uppercase tracking-widest">Visibility</span>
                        <span className="text-[1.1rem] font-black text-white">{visibility ? (visibility / 1000).toFixed(1) : 0} km</span>
                    </div>
                    <span className="text-[1.5rem] opacity-30">👁️</span>
                </div>
                <div className="p-4 glass-light rounded-3xl flex items-center justify-between">
                    <div className="flex flex-col">
                        <span className="text-[0.65rem] font-bold text-white/40 uppercase tracking-widest">Pressure</span>
                        <span className="text-[1.1rem] font-black text-white">{main.pressure} hPa</span>
                    </div>
                    <span className="text-[1.5rem] opacity-30">📉</span>
                </div>
            </div>
        </div>
    );
}

function getWindDir(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
}

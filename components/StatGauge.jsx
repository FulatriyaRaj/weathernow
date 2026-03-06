'use client';

import { useEffect, useState } from 'react';

export default function StatGauge({ label, value, max, unit, color = '#6366f1' }) {
    const [offset, setOffset] = useState(251.2); // Full circumference for a half-circle is tricky, but let's use a standard circle logic and rotate

    // For a semi-circle (180 deg):
    // Radius = 40
    // Circumference = 2 * PI * 40 = ~251.2
    // Semi-circumference = ~125.6

    const percentage = Math.min((value / max) * 100, 100);
    const strokeDasharray = 251.2;
    const strokeDashoffset = strokeDasharray - (strokeDasharray * (percentage * 0.5)) / 100;

    useEffect(() => {
        const timer = setTimeout(() => {
            setOffset(strokeDashoffset);
        }, 100);
        return () => clearTimeout(timer);
    }, [strokeDashoffset]);

    return (
        <div className="flex flex-col items-center justify-center p-4 glass-light rounded-3xl group transition-all hover:bg-white/15">
            <div className="relative w-32 h-20 flex items-center justify-center overflow-hidden">
                <svg className="w-32 h-32 absolute top-0 rotate-[180deg]" viewBox="0 0 100 100">
                    {/* Background Track */}
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="8"
                        strokeDasharray="125.6 251.2"
                        strokeLinecap="round"
                    />
                    {/* Active Fill */}
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={color}
                        strokeWidth="8"
                        strokeDasharray="125.6 251.2"
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        style={{
                            transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
                            filter: `drop-shadow(0 0 8px ${color}80)`
                        }}
                    />
                </svg>

                <div className="absolute top-8 flex flex-col items-center">
                    <span className="text-2xl font-black text-white">{value}</span>
                    <span className="text-[0.65rem] text-white/50 font-bold uppercase tracking-widest">{unit}</span>
                </div>
            </div>

            <span className="text-[0.8rem] font-bold text-white/70 uppercase tracking-tighter mt-1 group-hover:text-white transition-colors">
                {label}
            </span>
        </div>
    );
}

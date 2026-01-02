"use client";

import { useMemo, useState } from "react";
import { format, eachDayOfInterval, startOfDay } from "date-fns";

interface ProgressChartProps {
    data: { date: string; value: number }[]; // Value 0-100
}

export default function ProgressChart({ data }: ProgressChartProps) {
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const chartData = useMemo(() => {
        const startDate = new Date(2026, 0, 1); // Jan 1, 2026
        const today = startOfDay(new Date());

        // Ensure we at least show up to today, even if it's before Jan 1 2026 (though highly unlikely based on prompt)
        // If today is before 2026, we just show empty or handle gracefully.
        // Assuming current date is >= Jan 1 2026. If not, chart might be empty.

        // Generate all days from start to today
        const days = eachDayOfInterval({ start: startDate, end: today });

        return days.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const found = data.find((d) => d.date === dateStr);
            return {
                date: day,
                label: format(day, "MMM d"),
                value: found ? found.value : 0,
            };
        });
    }, [data]);

    // Chart dimensions
    const width = 800;
    const height = 300;
    const padding = 40;
    const graphWidth = width - padding * 2;
    const graphHeight = height - padding * 2;

    if (chartData.length === 0) {
        return <div className="text-center p-10 text-zinc-400">Waiting for 2026...</div>;
    }

    // Scales
    const maxX = chartData.length - 1;
    const maxY = 100;

    const points = chartData.map((d, i) => {
        const x = padding + (i / (maxX || 1)) * graphWidth;
        const y = height - padding - (d.value / maxY) * graphHeight;
        return `${x},${y}`;
    }).join(" ");

    // Area path (close the loop for fill)
    const areaPath = `
    ${padding},${height - padding} 
    ${points} 
    ${padding + graphWidth},${height - padding} 
    ${padding},${height - padding}
  `;

    return (
        <div className="w-full overflow-x-auto pb-4">
            {/* Container with min-width to ensure chart doesn't squish too much on mobile */}
            <div className="min-w-[600px] bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-800 relative">
                <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-6">
                    Consistency Tracker (2026)
                </h3>

                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
                    {/* Grid Lines */}
                    {[0, 25, 50, 75, 100].map((tick) => {
                        const y = height - padding - (tick / maxY) * graphHeight;
                        return (
                            <g key={tick}>
                                <line
                                    x1={padding}
                                    y1={y}
                                    x2={width - padding}
                                    y2={y}
                                    stroke="currentColor"
                                    className="text-zinc-100 dark:text-zinc-800"
                                    strokeWidth="1"
                                />
                                <text
                                    x={padding - 10}
                                    y={y + 4}
                                    textAnchor="end"
                                    className="text-[10px] fill-zinc-400"
                                >
                                    {tick}%
                                </text>
                            </g>
                        );
                    })}

                    {/* Gradient Definition */}
                    <defs>
                        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" /> {/* Violet */}
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    {/* Area Fill */}
                    <polygon points={areaPath} fill="url(#chartGradient)" />

                    {/* Line Path */}
                    <polyline
                        points={points}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Active Dot & Tooltip */}
                    {chartData.map((d, i) => {
                        const x = padding + (i / (maxX || 1)) * graphWidth;
                        const y = height - padding - (d.value / maxY) * graphHeight;
                        const isHovered = hoveredIndex === i;

                        return (
                            <g key={i}>
                                {/* Invisible hit area for easier hovering */}
                                <rect
                                    x={x - (graphWidth / (maxX || 1)) / 2}
                                    y={0}
                                    width={graphWidth / (maxX || 1)}
                                    height={height}
                                    fill="transparent"
                                    onMouseEnter={() => setHoveredIndex(i)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    className="cursor-crosshair"
                                />

                                {/* Dot (Only show if significant change or hovered? Let's show on hover or endpoints) */}
                                {/* Actually, for many days, many dots is clutter. Show only hovered. */}

                                {isHovered && (
                                    <g>
                                        <circle cx={x} cy={y} r="6" fill="#8b5cf6" stroke="white" strokeWidth="2" className="dark:stroke-zinc-900" />

                                        {/* Tooltip Background */}
                                        <rect
                                            x={x - 40}
                                            y={y - 50}
                                            width="80"
                                            height="40"
                                            rx="8"
                                            fill="#18181b" // zinc-950
                                            className="shadow-xl"
                                        />
                                        {/* Tooltip Text */}
                                        <text x={x} y={y - 30} textAnchor="middle" fill="white" className="text-[10px] font-bold">
                                            {d.value}%
                                        </text>
                                        <text x={x} y={y - 18} textAnchor="middle" fill="#a1a1aa" className="text-[9px]">
                                            {d.label}
                                        </text>
                                    </g>
                                )}
                            </g>
                        );
                    })}
                </svg>
            </div>
        </div>
    );
}

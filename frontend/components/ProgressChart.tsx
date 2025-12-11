'use client';

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

interface DataPoint {
    date: string;
    value: number;
    label: string;
}

interface Props {
    data: DataPoint[];
    title: string;
    color?: string;
}

export default function ProgressChart({ data, title, color = "#0F766E" }: Props) {
    if (!data || data.length === 0) return null;

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', width: '100%', height: '300px' }}>
            <h3 className="label" style={{ marginBottom: '1rem' }}>{title}</h3>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis
                        dataKey="label"
                        tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
                        interval="preserveStartEnd"
                    />
                    <YAxis tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            borderRadius: '8px',
                            border: 'none',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={3}
                        dot={{ r: 4, fill: color }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

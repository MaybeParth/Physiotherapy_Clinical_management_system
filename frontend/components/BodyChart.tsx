'use client';

import { useState } from 'react';

interface Props {
    onSelect: (part: string) => void;
    selectedPart: string | null;
}

export default function BodyChart({ onSelect, selectedPart }: Props) {
    // Simple abstract body representation using SVG circles/rects for click targets
    // In a real app, this would be a detailed medical illustration

    const bodyParts = [
        { id: 'Head', x: 150, y: 50, r: 25 },
        { id: 'Shoulder (L)', x: 100, y: 100, r: 20 },
        { id: 'Shoulder (R)', x: 200, y: 100, r: 20 },
        { id: 'Chest', x: 150, y: 120, r: 30 },
        { id: 'Elbow (L)', x: 80, y: 150, r: 15 },
        { id: 'Elbow (R)', x: 220, y: 150, r: 15 },
        { id: 'Wrist (L)', x: 60, y: 200, r: 10 },
        { id: 'Wrist (R)', x: 240, y: 200, r: 10 },
        { id: 'Back', x: 150, y: 180, r: 30 },
        { id: 'Hip', x: 150, y: 240, r: 35 },
        { id: 'Knee (L)', x: 120, y: 320, r: 20 },
        { id: 'Knee (R)', x: 180, y: 320, r: 20 },
        { id: 'Ankle (L)', x: 120, y: 400, r: 15 },
        { id: 'Ankle (R)', x: 180, y: 400, r: 15 },
    ];

    return (
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 className="label" style={{ marginBottom: '1rem' }}>Interactive Body Map</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Tap a body part to select
            </p>

            <svg width="300" height="450" viewBox="0 0 300 450" style={{ border: '1px dashed var(--border)', borderRadius: '12px' }}>
                {/* Connector Lines (Skeleton stick figure) */}
                <line x1="150" y1="75" x2="150" y2="240" stroke="#ccc" strokeWidth="4" />
                <line x1="100" y1="100" x2="200" y2="100" stroke="#ccc" strokeWidth="4" />
                <line x1="100" y1="100" x2="60" y2="200" stroke="#ccc" strokeWidth="4" />
                <line x1="200" y1="100" x2="240" y2="200" stroke="#ccc" strokeWidth="4" />
                <line x1="150" y1="240" x2="120" y2="400" stroke="#ccc" strokeWidth="4" />
                <line x1="150" y1="240" x2="180" y2="400" stroke="#ccc" strokeWidth="4" />

                {/* Interactive Points */}
                {bodyParts.map((part) => (
                    <g
                        key={part.id}
                        onClick={() => onSelect(part.id)}
                        style={{ cursor: 'pointer' }}
                    >
                        <circle
                            cx={part.x}
                            cy={part.y}
                            r={part.r}
                            fill={selectedPart === part.id ? 'var(--primary)' : 'rgba(255,255,255,0.8)'}
                            stroke={selectedPart === part.id ? 'var(--primary-dark)' : 'var(--text-muted)'}
                            strokeWidth="2"
                            className="hover-effect"
                        />
                        {/* Tooltip labels on hover could be added here, simplified for now */}
                    </g>
                ))}
            </svg>
            <div style={{ marginTop: '1rem', height: '1.5rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                {selectedPart || "None selected"}
            </div>
        </div>
    );
}

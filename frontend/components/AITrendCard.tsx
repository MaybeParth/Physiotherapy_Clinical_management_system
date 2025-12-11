'use client';

import { useState, useEffect } from 'react';
import { analyzeTrend } from '@/lib/api';

export default function AITrendCard({ records }: { records: any[] }) {
    const [insight, setInsight] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        if (!records || records.length < 2) {
            setInsight("Need more data points to analyze usage.");
            return;
        }

        setLoading(true);
        // Format simple string of data for AI
        const dataString = records.map(r => `${r.date}: ${r.test_type} = ${r.value} (${r.details})`).join('\n');

        try {
            const res = await analyzeTrend(dataString);
            setInsight(res.insight);
        } catch (e) {
            setInsight("Could not fetch AI insight.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)', border: '1px solid #bbf7d0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>🤖</span>
                    <h3 style={{ fontWeight: 600, color: '#166534' }}>AI Recovery Agent</h3>
                </div>
                <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="btn btn-outline"
                    style={{ fontSize: '0.8rem', padding: '0.3rem 0.8rem', background: 'white' }}
                >
                    {loading ? 'Analyzing...' : 'Analyze Progress'}
                </button>
            </div>

            {insight ? (
                <div style={{ fontSize: '0.95rem', lineHeight: '1.6', color: '#14532d' }}>
                    {insight}
                </div>
            ) : (
                <p style={{ color: '#86efac', fontSize: '0.9rem', fontStyle: 'italic' }}>
                    "Tap analyze to see how this patient is performing compared to benchmarks."
                </p>
            )}
        </div>
    );
}

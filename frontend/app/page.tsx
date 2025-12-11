'use client';

import { useEffect, useState } from 'react';
import { fetchDashboardStats } from '@/lib/api';
import Link from 'next/link';

interface Stats {
  total_patients: number;
  active_appointments: number;
  completed_tests: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <h1 className="title">Dashboard</h1>
        <p className="subtitle">Welcome back, Dr. User</p>
      </header>

      <div className="grid">
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 className="label">Total Patients</h3>
          <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--primary)' }}>
            {stats?.total_patients ?? '-'}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Registered in system</p>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 className="label">Appointments Today</h3>
          <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--accent)' }}>
            {stats?.active_appointments ?? '-'}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Scheduled visits</p>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 className="label">Tests Conducted</h3>
          <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--text-primary)' }}>
            {stats?.completed_tests ?? '-'}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total records</p>
        </div>
      </div>

      <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem' }}>
        <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Quick Actions</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/patients/new">
            <button className="btn btn-primary">Add New Patient</button>
          </Link>
          <Link href="/patients">
            <button className="btn btn-outline">View All Patients</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

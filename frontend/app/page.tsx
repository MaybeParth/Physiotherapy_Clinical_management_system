'use client';

import { useEffect, useState } from 'react';
import { fetchDashboardStats } from '@/lib/api';
import Link from 'next/link';
import { format } from 'date-fns';

interface Appointment {
  id: number;
  start_time: string;
  notes: string;
}

interface Stats {
  total_patients: number;
  active_appointments: number;
  completed_tests: number;
  doctor_name: string;
  todays_appointments: Appointment[];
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
        <p className="subtitle">Welcome back, {stats?.doctor_name || 'Doctor'}</p>
      </header>

      <div className="grid">
        <Link href="/patients" style={{ textDecoration: 'none' }}>
          <div className="glass-panel hover-effect" style={{ padding: '1.5rem', cursor: 'pointer' }}>
            <h3 className="label">Total Patients</h3>
            <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--primary)' }}>
              {stats?.total_patients ?? '-'}
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Registered in system</p>
          </div>
        </Link>

        <Link href="/schedule" style={{ textDecoration: 'none' }}>
          <div className="glass-panel hover-effect" style={{ padding: '1.5rem', cursor: 'pointer' }}>
            <h3 className="label">Appointments Today</h3>
            <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--accent)' }}>
              {stats?.active_appointments ?? '-'}
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Scheduled visits</p>
          </div>
        </Link>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 className="label">Tests Conducted</h3>
          <div style={{ fontSize: '3rem', fontWeight: '700', color: 'var(--text-primary)' }}>
            {stats?.completed_tests ?? '-'}
          </div>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total records</p>
        </div>
      </div>

      <div className="glass-panel" style={{ marginTop: '2rem', padding: '2rem' }}>
        <h3 className="label" style={{ marginBottom: '1rem' }}>Today's Schedule</h3>
        {stats?.todays_appointments && stats.todays_appointments.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {stats.todays_appointments.map((apt) => (
              <div key={apt.id} className="glass-panel" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <span style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--primary)' }}>
                    {format(new Date(apt.start_time), 'h:mm a')}
                  </span>
                  <span style={{ marginLeft: '1rem', fontWeight: '500' }}>{apt.notes}</span>
                </div>
                <Link href="/schedule">
                  <button className="btn btn-sm btn-outline">View</button>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: 'var(--text-muted)' }}>No appointments scheduled for today.</p>
        )}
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


'use client';

import { useEffect, useState } from 'react';
import { fetchPatients } from '@/lib/api';
import Link from 'next/link';

interface Patient {
    id: number;
    name: string;
    age: number;
    gender: string;
    contact: string;
}

export default function PatientList() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPatients()
            .then((data) => {
                setPatients(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 className="title">Patients</h1>
                    <p className="subtitle">Manage your patient records</p>
                </div>
                <Link href="/patients/new">
                    <button className="btn btn-primary">Add Patient</button>
                </Link>
            </div>

            {loading ? (
                <p>Loading...</p>
            ) : patients.length === 0 ? (
                <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <p>No patients found.</p>
                    <Link href="/patients/new" style={{ color: 'var(--primary)', fontWeight: '500', marginTop: '1rem', display: 'inline-block' }}>
                        Get started by adding one &rarr;
                    </Link>
                </div>
            ) : (
                <div className="grid">
                    {patients.map((patient) => (
                        <Link href={`/patients/${patient.id}`} key={patient.id}>
                            <div className="glass-panel" style={{ padding: '1.5rem', cursor: 'pointer', transition: 'transform 0.2s' }}>
                                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{patient.name}</h3>
                                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                    <span>{patient.age} yrs</span>
                                    <span>{patient.gender}</span>
                                </div>
                                <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    {patient.contact}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

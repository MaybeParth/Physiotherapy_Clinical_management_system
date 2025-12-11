'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchPatient, createTestRecord } from '@/lib/api';

interface TestRecord {
    id: number;
    test_type: string;
    details: string;
    date: string;
}

interface Patient {
    id: number;
    name: string;
    age: number;
    gender: string;
    contact: string;
    medical_history: string;
    test_records: TestRecord[];
    created_at: string;
}

export default function PatientDetails() {
    const params = useParams();
    const id = params?.id ? parseInt(params.id as string) : null;

    const [patient, setPatient] = useState<Patient | null>(null);
    const [loading, setLoading] = useState(true);
    const [showTestForm, setShowTestForm] = useState(false);
    const [newTest, setNewTest] = useState({ test_type: 'ROM', details: '' });

    useEffect(() => {
        if (id) {
            loadPatient();
        }
    }, [id]);

    const loadPatient = () => {
        if (!id) return;
        fetchPatient(id)
            .then((data) => {
                setPatient(data);
                setLoading(false);
            })
            .catch((err) => console.error(err));
    };

    const handleCreateTest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;
        try {
            await createTestRecord(id, newTest);
            setShowTestForm(false);
            setNewTest({ test_type: 'ROM', details: '' });
            loadPatient(); // Refresh data
        } catch (err) {
            alert('Failed to add test record');
        }
    };

    if (!id) return <div>Invalid ID</div>;
    if (loading) return <div className="container">Loading...</div>;
    if (!patient) return <div className="container">Patient not found</div>;

    return (
        <div className="container">
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="title">{patient.name}</h1>
                        <p className="subtitle" style={{ marginBottom: '0.5rem' }}>
                            {patient.age} yrs • {patient.gender}
                        </p>
                        <p style={{ color: 'var(--text-secondary)' }}>{patient.contact}</p>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                        Registered on {new Date(patient.created_at).toLocaleDateString()}
                    </div>
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <h3 className="label">Medical History</h3>
                    <p style={{ lineHeight: '1.6' }}>{patient.medical_history || 'No records.'}</p>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 className="title" style={{ fontSize: '1.5rem' }}>Clinical Tests & Records</h2>
                <button className="btn btn-primary" onClick={() => setShowTestForm(!showTestForm)}>
                    {showTestForm ? 'Cancel' : 'Add New Test'}
                </button>
            </div>

            {showTestForm && (
                <form onSubmit={handleCreateTest} className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', borderLeft: '4px solid var(--primary)' }}>
                    <h3 style={{ marginBottom: '1rem' }}>New Record</h3>
                    <div className="grid" style={{ gridTemplateColumns: '1fr 2fr auto' }}>
                        <div className="input-group">
                            <label className="label">Test Type</label>
                            <select
                                className="input"
                                value={newTest.test_type}
                                onChange={(e) => setNewTest({ ...newTest, test_type: e.target.value })}
                            >
                                <option value="ROM">Range of Motion (ROM)</option>
                                <option value="MMT">Manual Muscle Testing</option>
                                <option value="Pain">Pain Scale</option>
                                <option value="General">General/Other</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <label className="label">Details / Remarks</label>
                            <input
                                className="input"
                                required
                                placeholder="e.g. Flexion: 120 deg, limited by pain"
                                value={newTest.details}
                                onChange={(e) => setNewTest({ ...newTest, details: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '1rem' }}>
                            <button type="submit" className="btn btn-primary">Save</button>
                        </div>
                    </div>
                </form>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {patient.test_records && patient.test_records.length > 0 ? (
                    patient.test_records.map((test) => (
                        <div key={test.id} className="glass-panel" style={{ padding: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{test.test_type}</span>
                                <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    {new Date(test.date).toLocaleString()}
                                </span>
                            </div>
                            <p>{test.details}</p>
                        </div>
                    ))
                ) : (
                    <p style={{ color: 'var(--text-secondary)' }}>No tests recorded yet.</p>
                )}
            </div>
        </div>
    );
}

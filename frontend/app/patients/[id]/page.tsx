'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { fetchPatient, createTestRecord, generateReport, generateSoapNotes, analyzeTrend } from '@/lib/api';
import BodyChart from '@/components/BodyChart';
import ProgressChart from '@/components/ProgressChart';
import AITrendCard from '@/components/AITrendCard';

interface TestRecord {
    id: number;
    test_type: string;
    body_part?: string;
    value?: number;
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

    // Report Modal State
    const [showReportModal, setShowReportModal] = useState(false);
    const [reportData, setReportData] = useState({ diagnosis: '', treatment_plan: '', notes: '' });

    // Form State
    const [newTest, setNewTest] = useState({
        test_type: 'Pain',
        body_part: '',
        value: '', // Input as string, convert to int
        details: ''
    });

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
            await createTestRecord(id, {
                ...newTest,
                value: newTest.value ? parseInt(newTest.value) : null
            });
            setShowTestForm(false);
            setNewTest({ test_type: 'Pain', body_part: '', value: '', details: '' });
            loadPatient(); // Refresh data
        } catch (err) {
            alert('Failed to add test record');
        }
    };

    const handleGenerateReport = async () => {
        if (!id || !reportData.diagnosis || !reportData.treatment_plan) {
            alert('Please fill in Diagnosis and Treatment Plan');
            return;
        }
        try {
            const blob = await generateReport({
                patient_id: id,
                ...reportData
            });

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Report-${patient?.name}.pdf`; // or use filename from response
            document.body.appendChild(a);
            a.click();
            a.remove();

            setShowReportModal(false);
            setReportData({ diagnosis: '', treatment_plan: '', notes: '' });
        } catch (err) {
            alert('Failed to generate report');
        }
    };

    // Prepare Chart Data
    const getChartData = (type: string) => {
        if (!patient?.test_records) return [];
        return patient.test_records
            .filter(r => r.test_type === type && r.value !== null)
            .map(r => ({
                date: r.date,
                label: new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                value: r.value || 0
            }))
            .slice(-10); // Last 10 records
    };

    if (!id) return <div>Invalid ID</div>;
    if (loading) return <div className="container">Loading...</div>;
    if (!patient) return <div className="container">Patient not found</div>;

    return (
        <div className="container">
            {/* Header Section */}
            <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <h1 className="title">{patient.name}</h1>
                        <p className="subtitle" style={{ marginBottom: '0.5rem' }}>
                            {patient.age} yrs • {patient.gender}
                        </p>
                        <p style={{ color: 'var(--text-secondary)' }}>{patient.contact}</p>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'flex-end' }}>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                            Registered on {new Date(patient.created_at).toLocaleDateString()}
                        </div>
                        <button className="btn btn-outline" onClick={() => setShowReportModal(true)}>
                            📄 Generate Report
                        </button>
                    </div>
                </div>
            </div>

            {/* Analytics Section */}
            <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Analytics & Progress</h2>

            <div style={{ marginBottom: '2rem' }}>
                <AITrendCard records={patient.test_records} />
            </div>

            <div className="grid" style={{ marginBottom: '3rem', gridTemplateColumns: '1fr 1fr' }}>
                <ProgressChart
                    title="Pain Levels (0-10)"
                    data={getChartData('Pain')}
                    color="#EF4444" // Red for pain
                />
                <ProgressChart
                    title="Range of Motion (degrees)"
                    data={getChartData('ROM')}
                    color="#0F766E" // Teal for improvement
                />
            </div>

            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>

                {/* Left Column: Interactive Body Map form */}
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: 0 }}>Add Clinical Record</h2>
                    </div>

                    <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', gap: '2rem' }}>
                            <div style={{ flexShrink: 0 }}>
                                <BodyChart
                                    selectedPart={newTest.body_part}
                                    onSelect={(part) => setNewTest({ ...newTest, body_part: part })}
                                />
                            </div>

                            <form onSubmit={handleCreateTest} style={{ flexGrow: 1 }}>
                                <div className="input-group">
                                    <label className="label">Test / Metric Type</label>
                                    <select
                                        className="input"
                                        value={newTest.test_type}
                                        onChange={(e) => setNewTest({ ...newTest, test_type: e.target.value })}
                                    >
                                        <option value="Pain">Pain Scale (VAS)</option>
                                        <option value="ROM">Range of Motion (ROM)</option>
                                        <option value="MMT">Manual Muscle Testing</option>
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label className="label">Value (Numeric)</label>
                                    <input
                                        type="number"
                                        className="input"
                                        placeholder={newTest.test_type === 'Pain' ? "0 - 10" : "Degrees / Grade"}
                                        value={newTest.value}
                                        onChange={(e) => setNewTest({ ...newTest, value: e.target.value })}
                                    />
                                </div>

                                <div className="input-group">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <label className="label" style={{ marginBottom: 0 }}>Clinical Notes</label>
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                            onClick={async () => {
                                                if (!newTest.details) return alert("Enter raw notes first!");
                                                try {
                                                    const res = await generateSoapNotes(newTest.details);
                                                    setNewTest({ ...newTest, details: res.soap_notes });
                                                } catch (e) {
                                                    alert("AI Error: Check API Key");
                                                }
                                            }}
                                        >
                                            ✨ Auto-SOAP
                                        </button>
                                    </div>
                                    <textarea
                                        className="input"
                                        rows={6}
                                        required
                                        placeholder="Quick type raw notes here... press 'Auto-SOAP' to format."
                                        value={newTest.details}
                                        onChange={(e) => setNewTest({ ...newTest, details: e.target.value })}
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                    Save Record
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Right Column: History List */}
                <div style={{ flex: 1 }}>
                    <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>History</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {patient.test_records && patient.test_records.length > 0 ? (
                            [...patient.test_records].reverse().map((test) => (
                                <div key={test.id} className="glass-panel" style={{ padding: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <div>
                                            <span style={{ fontWeight: '700', color: 'var(--primary-dark)', marginRight: '0.5rem' }}>{test.test_type}</span>
                                            {test.value !== null && <span className="btn-primary" style={{ padding: '0.1rem 0.5rem', borderRadius: '12px', fontSize: '0.8rem' }}>{test.value}</span>}
                                        </div>
                                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                            {new Date(test.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {test.body_part && <div style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Location: {test.body_part}</div>}
                                    <p style={{ color: 'var(--text-secondary)' }}>{test.details}</p>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>No tests recorded yet.</p>
                        )}
                    </div>
                </div>

            </div>
            {/* Report Modal */}
            {showReportModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '600px', background: 'white', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 className="title" style={{ marginBottom: '1.5rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
                            Generate Medical Report
                        </h2>

                        <div className="input-group">
                            <label className="label">Diagnosis</label>
                            <input
                                className="input"
                                placeholder="e.g. Acute Lumbar Strain"
                                value={reportData.diagnosis}
                                onChange={(e) => setReportData({ ...reportData, diagnosis: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label className="label">Treatment Plan / Prescription</label>
                            <textarea
                                className="input"
                                rows={6}
                                placeholder="e.g. 1. Ibuprofen 400mg twice daily&#10;2. Heat therapy 15 mins&#10;3. Gentle stretching exercises"
                                value={reportData.treatment_plan}
                                onChange={(e) => setReportData({ ...reportData, treatment_plan: e.target.value })}
                            />
                        </div>

                        <div className="input-group">
                            <label className="label">Additional Notes</label>
                            <textarea
                                className="input"
                                rows={3}
                                placeholder="Follow up in 2 weeks..."
                                value={reportData.notes}
                                onChange={(e) => setReportData({ ...reportData, notes: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                            <button className="btn btn-primary" onClick={handleGenerateReport} style={{ flex: 1 }}>
                                Generate PDF
                            </button>
                            <button className="btn btn-outline" onClick={() => setShowReportModal(false)} style={{ flex: 1 }}>
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

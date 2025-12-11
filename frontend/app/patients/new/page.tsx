'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPatient } from '@/lib/api';

export default function NewPatient() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        age: '',
        gender: 'Male',
        contact: '',
        medical_history: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await createPatient({
                ...formData,
                age: parseInt(formData.age),
            });
            router.push('/patients');
        } catch (err) {
            console.error(err);
            alert('Failed to create patient');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px' }}>
            <h1 className="title" style={{ marginBottom: '2rem' }}>Add New Patient</h1>

            <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2rem' }}>
                <div className="input-group">
                    <label className="label">Full Name</label>
                    <input
                        name="name"
                        required
                        className="input"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="input-group">
                        <label className="label">Age</label>
                        <input
                            name="age"
                            type="number"
                            required
                            className="input"
                            value={formData.age}
                            onChange={handleChange}
                            placeholder="30"
                        />
                    </div>
                    <div className="input-group">
                        <label className="label">Gender</label>
                        <select
                            name="gender"
                            className="input"
                            value={formData.gender}
                            onChange={handleChange}
                        >
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>

                <div className="input-group">
                    <label className="label">Contact Number</label>
                    <input
                        name="contact"
                        required
                        className="input"
                        value={formData.contact}
                        onChange={handleChange}
                        placeholder="+1 234 567 8900"
                    />
                </div>

                <div className="input-group">
                    <label className="label">Medical History / Chief Complaint</label>
                    <textarea
                        name="medical_history"
                        className="input"
                        rows={4}
                        value={formData.medical_history}
                        onChange={handleChange}
                        placeholder="e.g. Lower back pain since 2 weeks..."
                    />
                </div>

                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Patient'}
                    </button>
                    <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => router.back()}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}

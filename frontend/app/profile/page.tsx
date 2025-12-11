'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { uploadDegree, updateProfile, uploadSignature } from '@/lib/api';

export default function ProfilePage() {
    const { user } = useAuth();
    const [file, setFile] = useState<File | null>(null);
    const [sigFile, setSigFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const [fullName, setFullName] = useState(user?.full_name || '');
    const [specialization, setSpecialization] = useState(user?.specialization || '');
    const [saving, setSaving] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);
        try {
            await uploadDegree(formData);
            alert('Degree uploaded successfully!');
            window.location.reload();
        } catch (err) {
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleSigUpload = async () => {
        if (!sigFile) return;
        setUploading(true); // Re-using uploading state
        try {
            await uploadSignature(sigFile);
            alert('Signature uploaded successfully!');
            window.location.reload();
        } catch (err) {
            alert('Signature upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const formData = new FormData();
        formData.append('full_name', fullName);
        formData.append('specialization', specialization);

        try {
            await updateProfile(formData);
            alert('Profile updated!');
            window.location.reload();
        } catch (err) {
            alert('Update failed');
        } finally {
            setSaving(false);
        }
    };

    if (!user) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <h1 className="title" style={{ marginBottom: '2rem' }}>Doctor Profile</h1>

            <div className="grid">
                {/* Personal Details Form */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Personal Details</h2>
                    <form onSubmit={handleUpdate}>
                        <div className="input-group">
                            <label className="label">Username</label>
                            <input className="input" value={user.username} disabled style={{ opacity: 0.7 }} />
                        </div>
                        <div className="input-group">
                            <label className="label">Full Name</label>
                            <input
                                className="input"
                                value={fullName}
                                onChange={e => setFullName(e.target.value)}
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">Specialization</label>
                            <input
                                className="input"
                                value={specialization}
                                onChange={e => setSpecialization(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                </div>

                {/* Degree Upload Section */}
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Verification Documents</h2>

                    {/* Degree Upload */}
                    <div style={{ marginBottom: '2rem' }}>
                        <label className="label">Upload Degree / Certificate (PDF/Image)</label>
                        <input
                            type="file"
                            accept=".pdf,image/*"
                            onChange={handleFileChange}
                            style={{ marginTop: '0.5rem' }}
                        />
                        <button
                            className="btn btn-outline"
                            style={{ marginTop: '1rem' }}
                            onClick={handleUpload}
                            disabled={!file || uploading}
                        >
                            {uploading ? 'Uploading...' : 'Upload Degree'}
                        </button>
                    </div>

                    {user.degree_file_path ? (
                        <div style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '8px', border: '1px solid #F59E0B', color: '#B45309', marginBottom: '2rem' }}>
                            <strong>⏳ Uploaded (Pending Verification)</strong>
                            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem', wordBreak: 'break-all' }}>
                                File: {user.degree_file_path.split('/').pop()}
                            </div>
                            <div style={{ fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.8 }}>
                                Your credentials have been queued for administrative review.
                            </div>
                        </div>
                    ) : (
                        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', border: '1px solid #EF4444', color: '#B91C1C', marginBottom: '2rem' }}>
                            <strong>⚠ Not Verified</strong>
                            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                                Please upload your degree to complete your profile.
                            </div>
                        </div>
                    )}

                    {/* Signature Upload */}
                    <div style={{ borderTop: '1px solid #eee', paddingTop: '2rem' }}>
                        <h3 className="label" style={{ marginBottom: '1rem' }}>Digital Signature</h3>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                            Upload an image of your signature (PNG/JPG). This will be stamped on prescriptions.
                        </p>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                if (e.target.files) {
                                    setSigFile(e.target.files[0]);
                                }
                            }}
                        />
                        <button
                            className="btn btn-outline"
                            style={{ marginTop: '1rem', display: 'block' }}
                            onClick={handleSigUpload}
                            disabled={!sigFile}
                        >
                            Upload Signature
                        </button>

                        {user.signature_file_path && (
                            <div style={{ marginTop: '1rem', color: 'var(--primary)', fontSize: '0.9rem' }}>
                                ✅ Signature on file
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

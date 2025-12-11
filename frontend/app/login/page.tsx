'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { loginDoctor, registerDoctor } from '@/lib/api';

export default function LoginPage() {
    const { login } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Form State
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [specialization, setSpecialization] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                // OAuth2 Password Flow expects form-data
                const formData = new FormData();
                formData.append('username', username);
                formData.append('password', password);

                const data = await loginDoctor(formData);
                login(data.access_token);
            } else {
                // Register Logic
                await registerDoctor({
                    username,
                    password,
                    full_name: fullName,
                    specialization
                });
                // Auto-login after register
                const formData = new FormData();
                formData.append('username', username);
                formData.append('password', password);
                const data = await loginDoctor(formData);
                login(data.access_token);
            }
        } catch (err) {
            setError(isLogin ? 'Invalid credentials' : 'Registration failed. Username might be taken.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <div className="glass-panel" style={{ padding: '3rem', width: '100%', maxWidth: '400px' }}>
                <h1 className="title" style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    {isLogin ? 'Welcome Back' : 'Join PhysioFlow'}
                </h1>

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="label">Username</label>
                        <input
                            className="input"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>

                    {!isLogin && (
                        <>
                            <div className="input-group">
                                <label className="label">Full Name</label>
                                <input
                                    className="input"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="Dr. John Doe"
                                    required
                                />
                            </div>
                            <div className="input-group">
                                <label className="label">Specialization</label>
                                <input
                                    className="input"
                                    value={specialization}
                                    onChange={(e) => setSpecialization(e.target.value)}
                                    placeholder="Orthopedic, Sports..."
                                />
                            </div>
                        </>
                    )}

                    <div className="input-group">
                        <label className="label">Password</label>
                        <input
                            type="password"
                            className="input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && <p style={{ color: 'red', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</p>}

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                        {loading ? 'Processing...' : (isLogin ? 'Login' : 'Create Account')}
                    </button>
                </form>

                <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                    <span
                        style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                        onClick={() => setIsLogin(!isLogin)}
                    >
                        {isLogin ? 'Sign up' : 'Log in'}
                    </span>
                </p>
            </div>
        </div>
    );
}

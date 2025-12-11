const API_URL = 'http://localhost:8000';

export async function fetchDashboardStats() {
    const res = await fetch(`${API_URL}/dashboard-stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
}

export async function fetchPatients() {
    const res = await fetch(`${API_URL}/patients/`);
    if (!res.ok) throw new Error('Failed to fetch patients');
    return res.json();
}

export async function createPatient(data: any) {
    const res = await fetch(`${API_URL}/patients/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create patient');
    return res.json();
}

export async function fetchPatient(id: number) {
    const res = await fetch(`${API_URL}/patients/${id}`);
    if (!res.ok) throw new Error('Failed to fetch patient');
    return res.json();
}

export async function createTestRecord(patientId: number, data: any) {
    const res = await fetch(`${API_URL}/patients/${patientId}/tests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create test record');
    return res.json();
}

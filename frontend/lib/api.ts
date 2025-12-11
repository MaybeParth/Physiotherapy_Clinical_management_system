const API_URL = 'http://localhost:8000';

function getHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
}

export async function fetchDashboardStats() {
    const res = await fetch(`${API_URL}/dashboard-stats`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
}

export async function fetchPatients() {
    const res = await fetch(`${API_URL}/patients/`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch patients');
    return res.json();
}

export async function createPatient(data: any) {
    const res = await fetch(`${API_URL}/patients/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create patient');
    return res.json();
}

export async function fetchPatient(id: number) {
    const res = await fetch(`${API_URL}/patients/${id}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch patient');
    return res.json();
}

export async function createTestRecord(patientId: number, data: any) {
    const res = await fetch(`${API_URL}/patients/${patientId}/tests/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create test record');
    return res.json();
}

// Schedule/Appointment API Calls
export async function fetchAppointments() {
    const res = await fetch(`${API_URL}/appointments/`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch appointments');
    return res.json();
}

export async function createAppointment(data: any) {
    const res = await fetch(`${API_URL}/appointments/`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create appointment');
    return res.json();
}

export async function deleteAppointment(id: number) {
    const res = await fetch(`${API_URL}/appointments/${id}`, {
        method: 'DELETE',
        headers: getHeaders(),
    });
    if (!res.ok) throw new Error('Failed to delete appointment');
    return res.json();
}
export async function loginDoctor(formData: FormData) {
    const res = await fetch(`${API_URL}/token`, {
        method: 'POST',
        body: formData, // OAuth2 expects form data, no JSON header
    });
    if (!res.ok) throw new Error('Login failed');
    return res.json();
}

export async function registerDoctor(data: any) {
    const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
}

export async function updateProfile(formData: FormData) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/doctors/me`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }, // Form data handles content-type for files/multipart, browser sets it
        body: formData,
    });
    if (!res.ok) throw new Error('Update failed');
    return res.json();
}

export async function uploadDegree(formData: FormData) {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}/doctors/upload-degree`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }, // Form data handles content-type for files/multipart
        body: formData,
    });
    if (!res.ok) throw new Error('Upload failed');
    return res.json();
}

export async function uploadSignature(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_URL}/doctors/upload-signature`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: formData,
    });
    if (!res.ok) throw new Error('Failed to upload signature');
    return res.json();
}

export async function generateReport(data: any) {
    const res = await fetch(`${API_URL}/reports/generate`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to generate report');
    return res.blob();
}

// AI Service API Calls
export async function generateSoapNotes(rawNotes: string) {
    const res = await fetch(`${API_URL}/ai/soap`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ raw_notes: rawNotes }),
    });
    if (!res.ok) throw new Error('Failed to generate SOAP notes');
    return res.json();
}

export async function analyzeTrend(progressData: string) {
    const res = await fetch(`${API_URL}/ai/trend`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ progress_data: progressData }),
    });
    if (!res.ok) throw new Error('Failed to analyze trend');
    return res.json();
}

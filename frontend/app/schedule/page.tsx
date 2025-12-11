'use client';

import { useState, useEffect } from 'react';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { dateFnsLocalizer } from 'react-big-calendar';
import { Calendar } from 'react-big-calendar';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { fetchAppointments, createAppointment, deleteAppointment } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const locales = {
    'en-US': enUS,
};

const localizer = dateFnsLocalizer({
    format,
    parse,
    startOfWeek,
    getDay,
    locales,
});

interface Appointment {
    id: number;
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
}

export default function SchedulePage() {
    const { user } = useAuth();
    const [events, setEvents] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    // New Event State
    const [showModal, setShowModal] = useState(false);
    const [newEvent, setNewEvent] = useState({ title: '', start: '', end: '' });

    useEffect(() => {
        loadAppointments();
    }, []);

    const loadAppointments = async () => {
        try {
            const data = await fetchAppointments();
            const formattedEvents = data.map((appt: any) => ({
                id: appt.id,
                title: appt.notes || 'Appointment',
                start: new Date(appt.start_time),
                end: new Date(appt.end_time),
            }));
            setEvents(formattedEvents);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectSlot = ({ start, end }: { start: Date; end: Date }) => {
        setNewEvent({
            title: '',
            start: format(start, "yyyy-MM-dd'T'HH:mm"), // Format for datetime-local
            end: format(end, "yyyy-MM-dd'T'HH:mm")
        });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!newEvent.title || !newEvent.start || !newEvent.end) return;
        try {
            await createAppointment({
                start_time: newEvent.start, // Send local ISO string (YYYY-MM-DDTHH:mm) directly
                end_time: newEvent.end,
                notes: newEvent.title
            });
            setShowModal(false);
            loadAppointments();
        } catch (err) {
            alert('Failed to save appointment');
        }
    };

    const handleSelectEvent = async (event: Appointment) => {
        if (confirm(`Delete appointment "${event.title}"?`)) {
            try {
                await deleteAppointment(event.id);
                loadAppointments();
            } catch (err) {
                alert('Failed to delete');
            }
        }
    };

    if (loading) return <div className="container">Loading Schedule...</div>;

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 className="title">Schedule</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Appointment</button>
            </div>

            <div className="glass-panel" style={{ height: '70vh', padding: '1rem', background: 'white' }}>
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%' }}
                    selectable
                    onSelectSlot={handleSelectSlot}
                    onSelectEvent={handleSelectEvent}
                    views={['month', 'week', 'day']}
                    defaultView="week"
                />
            </div>

            {/* Simple Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
                }}>
                    <div className="glass-panel" style={{ padding: '2rem', width: '400px', background: 'white' }}>
                        <h3 className="label" style={{ marginBottom: '1rem' }}>New Appointment</h3>
                        <div className="input-group">
                            <label className="label">Title / Note</label>
                            <input
                                className="input"
                                value={newEvent.title}
                                onChange={e => setNewEvent({ ...newEvent, title: e.target.value })}
                                placeholder="e.g. Patient John Doe - Initial"
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">Start Time</label>
                            <input
                                type="datetime-local"
                                className="input"
                                value={newEvent.start}
                                onChange={e => setNewEvent({ ...newEvent, start: e.target.value })}
                            />
                        </div>
                        <div className="input-group">
                            <label className="label">End Time</label>
                            <input
                                type="datetime-local"
                                className="input"
                                value={newEvent.end}
                                onChange={e => setNewEvent({ ...newEvent, end: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                            <button className="btn btn-primary" onClick={handleSave} style={{ flex: 1 }}>Save</button>
                            <button className="btn btn-outline" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

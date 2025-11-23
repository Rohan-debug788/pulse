import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, Video, MapPin, FileText } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { appointmentsAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface Appointment {
    id: number;
    doctor_name: string;
    doctor_specialty: string;
    start_time: string;
    end_time: string;
    status: string;
    type: string;
    room_id?: string;
}

export const Schedule: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAppointments();
    }, [activeTab]);

    const loadAppointments = async () => {
        setLoading(true);
        try {
            const response = await appointmentsAPI.getAll(activeTab);
            setAppointments(response.appointments || []);
        } catch (error) {
            console.error('Failed to load appointments:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const getDayOfMonth = (isoString: string) => {
        const date = new Date(isoString);
        return date.getDate();
    };

    const getMonthAbbr = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Schedule</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Manage your appointments and view history.</p>
                </div>
                <Button leftIcon={<CalendarIcon size={18} />}>New Appointment</Button>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--color-border)' }}>
                <button
                    onClick={() => setActiveTab('upcoming')}
                    style={{
                        padding: '1rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: activeTab === 'upcoming' ? '2px solid var(--color-primary)' : '2px solid transparent',
                        color: activeTab === 'upcoming' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    Upcoming
                </button>
                <button
                    onClick={() => setActiveTab('past')}
                    style={{
                        padding: '1rem 1.5rem',
                        background: 'none',
                        border: 'none',
                        borderBottom: activeTab === 'past' ? '2px solid var(--color-primary)' : '2px solid transparent',
                        color: activeTab === 'past' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    Past Appointments
                </button>
            </div>

            {/* List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <p>Loading appointments...</p>
                    </div>
                ) : appointments.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <CalendarIcon size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>No appointments found in this category.</p>
                    </div>
                ) : (
                    appointments.map(apt => (
                        <Card key={apt.id} variant="default" padding="lg" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            {/* Date Box */}
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '80px',
                                height: '80px',
                                backgroundColor: 'var(--color-secondary)',
                                borderRadius: 'var(--radius-md)',
                                color: 'var(--color-primary)',
                                fontWeight: 700,
                                lineHeight: 1.2
                            }}>
                                <span style={{ fontSize: '1.5rem' }}>{getDayOfMonth(apt.start_time)}</span>
                                <span style={{ fontSize: '0.875rem', textTransform: 'uppercase' }}>{getMonthAbbr(apt.start_time)}</span>
                            </div>

                            {/* Info */}
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{apt.doctor_name}</h3>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        padding: '0.25rem 0.75rem',
                                        borderRadius: '1rem',
                                        backgroundColor: apt.status === 'scheduled' ? 'var(--color-secondary)' : '#f3f4f6',
                                        color: apt.status === 'scheduled' ? 'var(--color-primary)' : '#6b7280',
                                        fontWeight: 600
                                    }}>
                                        {apt.status}
                                    </span>
                                </div>
                                <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>{apt.doctor_specialty}</p>
                                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <Clock size={16} />
                                        {formatTime(apt.start_time)}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        {apt.type === 'video' ? <Video size={16} /> : <MapPin size={16} />}
                                        {apt.type === 'video' ? 'Video' : 'In-Person'} Consultation
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                {apt.status === 'scheduled' && apt.type === 'video' && (
                                    <Button size="sm" onClick={() => navigate('/consultations')}>Join Call</Button>
                                )}
                                {apt.status === 'completed' && (
                                    <Button size="sm" variant="outline" leftIcon={<FileText size={16} />}>View Summary</Button>
                                )}
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

import React from 'react';
import { Activity, Heart, Weight, Thermometer, Calendar, Clock, Video } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const vitals = [
        { label: 'Heart Rate', value: '72 bpm', icon: Heart, color: '#ef4444', trend: '+2%' },
        { label: 'Blood Pressure', value: '120/80', icon: Activity, color: '#3b82f6', trend: 'Normal' },
        { label: 'Weight', value: '70 kg', icon: Weight, color: '#10b981', trend: '-1 kg' },
        { label: 'Temperature', value: '36.6 °C', icon: Thermometer, color: '#f59e0b', trend: 'Normal' },
    ];

    const upcomingAppointments = [
        { id: 1, doctor: 'Dr. Sarah Wilson', specialty: 'Cardiologist', time: '10:00 AM', date: 'Today' },
        { id: 2, doctor: 'Dr. James Chen', specialty: 'Dermatologist', time: '2:30 PM', date: 'Tomorrow' },
    ];

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }} className="animate-fade-in">
            <div>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Good Morning, Alex</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Here's your health summary for today.</p>
            </div>

            {/* Vitals Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
                {vitals.map((vital, index) => (
                    <Card key={vital.label} variant="glass" padding="md" className="animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                            <div style={{
                                padding: '0.75rem',
                                borderRadius: '50%',
                                backgroundColor: `${vital.color}20`,
                                color: vital.color
                            }}>
                                <vital.icon size={24} />
                            </div>
                            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', backgroundColor: 'white', padding: '0.25rem 0.5rem', borderRadius: '1rem' }}>
                                {vital.trend}
                            </span>
                        </div>
                        <div style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.25rem' }}>{vital.value}</div>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{vital.label}</div>
                    </Card>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                {/* Upcoming Appointments */}
                <Card>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.25rem' }}>Upcoming Appointments</h3>
                        <Button variant="ghost" size="sm" onClick={() => navigate('/schedule')}>View All</Button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {upcomingAppointments.map((apt) => (
                            <div key={apt.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '1rem',
                                backgroundColor: 'var(--color-background)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)'
                            }}>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                                    <div style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '50%',
                                        backgroundColor: 'var(--color-secondary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--color-primary)',
                                        fontWeight: 600
                                    }}>
                                        {apt.doctor.split(' ')[1][0]}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{apt.doctor}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>{apt.specialty}</div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>
                                            <Calendar size={14} /> {apt.date}
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                            <Clock size={14} /> {apt.time}
                                        </div>
                                    </div>
                                    <Button size="sm" leftIcon={<Video size={16} />} onClick={() => navigate('/consultations')}>Join</Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Quick Actions or Promo */}
                <Card variant="glass" style={{ backgroundImage: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%)', color: 'white', border: 'none' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'white' }}>Need a checkup?</h3>
                    <p style={{ opacity: 0.9, marginBottom: '2rem', lineHeight: 1.6 }}>
                        Book a consultation with our top specialists today. Same-day appointments available.
                    </p>
                    <Button style={{ backgroundColor: 'white', color: 'var(--color-primary)' }} onClick={() => navigate('/doctors')}>
                        Find a Doctor
                    </Button>
                </Card>
            </div>
        </div>
    );
};

import React, { useEffect, useState } from 'react';
import { Search, Filter, Star, Video } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { Input } from './Input';
// import { api } from '../services/api';

interface Doctor {
    id: number;
    name: string;
    specialty: string;
    bio: string;
}

export const DoctorList: React.FC = () => {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                // In a real app, we'd fetch from API
                // const data = await api.get('/api/doctors');
                // setDoctors(data);

                // Mock data for now since backend might be empty
                setDoctors([
                    { id: 1, name: 'Dr. Sarah Wilson', specialty: 'Cardiologist', bio: 'Expert in heart health with 15 years of experience.' },
                    { id: 2, name: 'Dr. James Chen', specialty: 'Dermatologist', bio: 'Specializing in skin care and cosmetic procedures.' },
                    { id: 3, name: 'Dr. Emily Brooks', specialty: 'Pediatrician', bio: 'Caring for children from infancy through adolescence.' },
                    { id: 4, name: 'Dr. Michael Ross', specialty: 'Neurologist', bio: 'Treating disorders of the nervous system.' },
                ]);
            } catch (error) {
                console.error('Failed to fetch doctors', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    if (isLoading) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading doctors...</div>;
    }

    const filteredDoctors = doctors.filter(doc =>
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Find a Doctor</h1>
                    <p style={{ color: 'var(--color-text-muted)' }}>Book appointments with top specialists.</p>
                </div>
                <Button variant="outline" leftIcon={<Filter size={18} />}>Filters</Button>
            </div>

            <div style={{ maxWidth: '600px' }}>
                <Input
                    placeholder="Search by name or specialty..."
                    leftIcon={<Search size={18} />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {filteredDoctors.map((doctor) => (
                    <Card key={doctor.id} variant="default" padding="none">
                        <div style={{ height: '120px', backgroundColor: 'var(--color-secondary)', position: 'relative' }}>
                            <div style={{
                                position: 'absolute',
                                bottom: '-40px',
                                left: '1.5rem',
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                backgroundColor: 'white',
                                border: '4px solid white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: 700,
                                color: 'var(--color-primary)',
                                boxShadow: 'var(--shadow-md)'
                            }}>
                                {doctor.name.split(' ')[1][0]}
                            </div>
                        </div>
                        <div style={{ padding: '3rem 1.5rem 1.5rem 1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>{doctor.name}</h3>
                                    <div style={{ color: 'var(--color-primary)', fontSize: '0.875rem', fontWeight: 500 }}>{doctor.specialty}</div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 600 }}>
                                    <Star size={16} fill="#f59e0b" color="#f59e0b" />
                                    4.9
                                </div>
                            </div>

                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.5rem', height: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {doctor.bio}
                            </p>

                            <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <Button variant="outline" size="sm" style={{ flex: 1 }} onClick={() => window.location.href = '/doctors'}>Profile</Button>
                                <Button size="sm" style={{ flex: 1 }} leftIcon={<Video size={16} />} onClick={() => window.location.href = '/consultations'}>Book</Button>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

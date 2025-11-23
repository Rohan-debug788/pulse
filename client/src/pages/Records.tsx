import React, { useState, useEffect } from 'react';
import { FileText, Search, Download, Eye, Activity, Pill, File } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { recordsAPI } from '../services/api';

interface Record {
    id: number;
    title: string;
    type: string;
    date: string;
    doctor: string;
    size: string;
}

export const Records: React.FC = () => {
    const [filter, setFilter] = useState<string>('All');
    const [search, setSearch] = useState('');
    const [records, setRecords] = useState<Record[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRecords();
    }, [filter, search]);

    const loadRecords = async () => {
        setLoading(true);
        try {
            const response = await recordsAPI.getAll(
                filter !== 'All' ? filter : undefined,
                search || undefined
            );
            setRecords(response.records || []);
        } catch (error) {
            console.error('Failed to load records:', error);
        } finally {
            setLoading(false);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Lab Result': return <Activity size={20} color="var(--color-primary)" />;
            case 'Prescription': return <Pill size={20} color="var(--color-accent)" />;
            case 'Imaging': return <FileText size={20} color="#9333ea" />;
            default: return <File size={20} color="var(--color-text-muted)" />;
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Medical Records</h1>
                <p style={{ color: 'var(--color-text-muted)' }}>Access and manage your medical history and documents.</p>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{
                    flex: 1,
                    minWidth: '300px',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center'
                }}>
                    <Search size={20} style={{ position: 'absolute', left: '1rem', color: 'var(--color-text-muted)' }} />
                    <input
                        type="text"
                        placeholder="Search records..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        style={{
                            width: '100%',
                            padding: '0.75rem 1rem 0.75rem 3rem',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)',
                            backgroundColor: 'rgba(255,255,255,0.5)',
                            fontSize: '1rem'
                        }}
                    />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {['All', 'Lab Result', 'Prescription', 'Imaging'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                padding: '0.75rem 1.25rem',
                                borderRadius: 'var(--radius-md)',
                                border: filter === f ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
                                backgroundColor: filter === f ? 'var(--color-primary)' : 'white',
                                color: filter === f ? 'white' : 'var(--color-text-main)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                fontWeight: 500
                            }}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* List */}
            <div style={{ display: 'grid', gap: '1rem' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <p>Loading records...</p>
                    </div>
                ) : records.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                        <FileText size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                        <p>No records found matching your criteria.</p>
                    </div>
                ) : (
                    records.map(record => (
                        <Card key={record.id} variant="default" padding="md" style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            transition: 'transform 0.2s',
                            cursor: 'pointer'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                <div style={{
                                    width: '48px',
                                    height: '48px',
                                    borderRadius: '12px',
                                    backgroundColor: '#f3f4f6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {getIcon(record.type)}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem' }}>{record.title}</h3>
                                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                        <span>{record.date}</span>
                                        <span>•</span>
                                        <span>{record.doctor}</span>
                                        <span>•</span>
                                        <span>{record.size}</span>
                                    </div>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <Button size="sm" variant="outline" leftIcon={<Eye size={16} />}>View</Button>
                                <Button size="sm" variant="ghost"><Download size={16} /></Button>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

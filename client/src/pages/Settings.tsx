import React, { useState } from 'react';
import { User, Bell, Shield, CreditCard, Save } from 'lucide-react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';

export const Settings: React.FC = () => {
    const [activeSection, setActiveSection] = useState('profile');
    const [loading, setLoading] = useState(false);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1000);
    };

    const menuItems = [
        { id: 'profile', label: 'Profile Settings', icon: <User size={20} /> },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
        { id: 'security', label: 'Security', icon: <Shield size={20} /> },
        { id: 'billing', label: 'Billing & Insurance', icon: <CreditCard size={20} /> },
    ];

    return (
        <div style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 140px)' }}>
            {/* Sidebar */}
            <div style={{ width: '280px', flexShrink: 0 }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Settings</h1>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                backgroundColor: activeSection === item.id ? 'var(--color-primary)' : 'transparent',
                                color: activeSection === item.id ? 'white' : 'var(--color-text-main)',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                textAlign: 'left',
                                fontWeight: 500
                            }}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
                <Card variant="glass" padding="xl">
                    {activeSection === 'profile' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Profile Information</h2>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '1rem' }}>
                                <div style={{
                                    width: '100px',
                                    height: '100px',
                                    borderRadius: '50%',
                                    backgroundColor: '#e5e7eb',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '2.5rem',
                                    color: '#9ca3af'
                                }}>
                                    JD
                                </div>
                                <Button variant="outline">Change Avatar</Button>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontWeight: 500 }}>First Name</label>
                                    <input type="text" defaultValue="John" className="input-field" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontWeight: 500 }}>Last Name</label>
                                    <input type="text" defaultValue="Doe" className="input-field" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontWeight: 500 }}>Email</label>
                                    <input type="email" defaultValue="john.doe@example.com" className="input-field" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <label style={{ fontWeight: 500 }}>Phone</label>
                                    <input type="tel" defaultValue="+1 (555) 123-4567" className="input-field" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <label style={{ fontWeight: 500 }}>Address</label>
                                <input type="text" defaultValue="123 Main St, Apt 4B, New York, NY 10001" className="input-field" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                            </div>
                        </div>
                    )}

                    {activeSection === 'notifications' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Notification Preferences</h2>
                            {['Email Notifications', 'SMS Alerts', 'Appointment Reminders', 'Marketing Updates'].map(item => (
                                <div key={item} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 'var(--radius-md)' }}>
                                    <span style={{ fontWeight: 500 }}>{item}</span>
                                    <input type="checkbox" defaultChecked style={{ width: '20px', height: '20px' }} />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Other sections would go here */}
                    {(activeSection === 'security' || activeSection === 'billing') && (
                        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-muted)' }}>
                            <Shield size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                            <p>This section is under development.</p>
                        </div>
                    )}

                    <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            leftIcon={<Save size={18} />}
                            onClick={handleSave}
                            disabled={loading}
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
};
